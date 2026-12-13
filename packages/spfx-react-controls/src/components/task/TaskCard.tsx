import React, { useCallback, useMemo } from "react";
import {
  Avatar,
  Card,
  ProgressBar,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  CheckmarkCircleFilled,
  CheckmarkCircleRegular,
  AlertRegular,
  ArrowRepeatAllRegular,
  AttachRegular,
  CalendarLtrRegular,
  ErrorCircleFilled,
  ArrowDownRegular,
  WeatherSunnyRegular,
  ClockRegular,
  FolderRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useTaskCardStyles } from "./useTaskCardStyles";
import type { ITaskCardProps } from "./ITaskCardProps";
import type { TaskStatus, TaskPriority } from "./ITaskItem";
import { TaskSource } from "./ITaskItem";
import {
  useLocalization,
  useTaskStrings,
} from "../../hooks/useLocalizationStrings";

// ─── Avatar colour pool (deterministic per assignee ID / name) ────────────────

const AVATAR_COLORS = [
  "brand",
  "colorful",
  "dark-red",
  "cranberry",
  "pumpkin",
  "peach",
  "marigold",
  "gold",
] as const;

type AvatarColor = (typeof AVATAR_COLORS)[number];

function hashIndex(str: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

// ─── Default date formatter ────────────────────────────────────────────────────

const defaultDateFormatter = (date: Date, locale: string): string => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  const tomorrowEnd = new Date(tomorrowStart);
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);

  const dayStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  if (dayStart.getTime() === todayStart.getTime()) return "Today";
  if (dayStart.getTime() === yesterdayStart.getTime()) return "Yesterday";
  if (dayStart.getTime() === tomorrowStart.getTime()) return "Tomorrow";

  // Within the next 7 days → short weekday
  const sevenDaysOut = new Date(todayStart);
  sevenDaysOut.setDate(sevenDaysOut.getDate() + 7);
  if (dayStart < sevenDaysOut && dayStart > todayStart) {
    return date.toLocaleDateString([locale], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  return date.toLocaleDateString([locale], {
    month: "short",
    day: "numeric",
    year: "2-digit",
  });
};

type StyleKey = keyof ReturnType<typeof useTaskCardStyles>;
const STATUS_CARD_CLASS: Record<TaskStatus, StyleKey> = {
  notStarted: "cardNotStarted",
  inProgress: "cardInProgress",
  completed: "cardCompleted",
  deferred: "cardDeferred",
  waitingOnOthers: "cardWaitingOnOthers",
  overdue: "cardDueDateOverdue",
};

const SOURCE_LABELS: Record<TaskSource, string> = {
  [TaskSource.Todo]: "To Do",
  [TaskSource.Planner]: "Planner",
  [TaskSource.GitHub]: "GitHub",
  [TaskSource.Jira]: "Jira",
  [TaskSource.Asana]: "Asana",
  [TaskSource.Trello]: "Trello",
  [TaskSource.DevOps]: "DevOps",
};

type SourceStyleKey = keyof ReturnType<typeof useTaskCardStyles>;
const SOURCE_STYLE: Record<TaskSource, SourceStyleKey> = {
  [TaskSource.Todo]: "sourceBadgeTodo",
  [TaskSource.Planner]: "sourceBadgePlanner",
  [TaskSource.GitHub]: "sourceBadgeGitHub",
  [TaskSource.Jira]: "sourceBadgeJira",
  [TaskSource.Asana]: "sourceBadgeAsana",
  [TaskSource.Trello]: "sourceBadgeTrello",
  [TaskSource.DevOps]: "sourceBadgeDevOps",
};

export const TaskCard: React.FC<ITaskCardProps> = React.memo(
  ({
    item,
    isSelected = false,
    onClick,
    onToggleComplete,
    showNotes = true,
    showCategories = true,
    showAssignees = true,
    showChecklistProgress = true,
    onRenderAssignee,
    dateFormatter = defaultDateFormatter,
    className,
    style,
  }) => {
    const styles = useTaskCardStyles();
    const strings = useTaskStrings();
    const localizationContext = useLocalization();
    const locale = localizationContext?.locale ?? navigator.language;
    const isCompleted = useMemo(
      () =>
        item.status === "completed" ||
        (item.percentComplete !== undefined && item.percentComplete >= 100),
      [item.status, item.percentComplete],
    );

    const effectiveStatus: TaskStatus = useMemo(() => {
      if (isCompleted) return "completed";
      return item.status ?? "notStarted";
    }, [isCompleted, item.status]);

    const dueDateDisplay = useMemo(():
      | { text: string; isOverdue: boolean }
      | undefined => {
      if (!item.dueDateTime) return undefined;
      const d = new Date(item.dueDateTime);
      const isOverdue = !isCompleted && d < new Date();
      return { text: dateFormatter(d, locale), isOverdue };
    }, [item.dueDateTime, isCompleted, dateFormatter]);

    const checklistProgress = useMemo(() => {
      if (!item.checklist || item.checklist.length === 0) return undefined;
      const checked = item.checklist.filter((c) => c.isChecked).length;
      return { checked, total: item.checklist.length };
    }, [item.checklist]);

    const assigneesToShow = useMemo(
      () => (item.assignees ?? []).slice(0, 3),
      [item.assignees],
    );

    const assigneeOverflow = useMemo(
      () => Math.max(0, (item.assignees?.length ?? 0) - 3),
      [item.assignees],
    );

    const contextLabel = useMemo((): string | undefined => {
      if (item.planName && item.bucketName)
        return `${item.planName} › ${item.bucketName}`;
      if (item.planName) return item.planName;
      if (item.bucketName) return item.bucketName;
      if (item.listName) return item.listName;
      return undefined;
    }, [item.planName, item.bucketName, item.listName]);

    const handleCardClick = useCallback(() => {
      if (onClick) {
        onClick(item);
        return;
      }
      if (item.webUrl) {
        window.open(item.webUrl, "_blank", "noopener,noreferrer");
      }
    }, [onClick, item]);

    const handleToggleComplete = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggleComplete?.(item);
      },
      [onToggleComplete, item],
    );

    const statusClass = STATUS_CARD_CLASS[effectiveStatus];

    const cardClass = [
      styles.card,
      styles[statusClass],
      isSelected ? styles.cardSelected : undefined,
      dueDateDisplay?.isOverdue ? styles.cardDueDateOverdue : undefined,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const renderPriorityIcon = (): React.ReactNode => {
      const p: TaskPriority | undefined = item.isImportant
        ? "important"
        : item.priority;
      if (p === "urgent") {
        return (
          <Tooltip content={strings.urgent} relationship="label">
            <span className={styles.iconInline}>
              <ErrorCircleFilled
                className={`${styles.priorityUrgent} ${styles.iconSize14}`}
              />
            </span>
          </Tooltip>
        );
      }
      if (p === "important") {
        return (
          <Tooltip content={strings.important} relationship="label">
            <span className={styles.iconInline}>
              <AlertRegular
                className={`${styles.priorityImportant} ${styles.iconSize14}`}
              />
            </span>
          </Tooltip>
        );
      }
      if (p === "low") {
        return (
          <Tooltip content={strings.lowPriority} relationship="label">
            <span className={styles.iconInline}>
              <ArrowDownRegular
                className={`${styles.priorityLow} ${styles.iconSize14}`}
              />
            </span>
          </Tooltip>
        );
      }
      return null;
    };

    const renderCompletionToggle = (): React.ReactNode => {
      if (!onToggleComplete) {
        // Read-only indicator
        if (isCompleted) {
          return (
            <CheckmarkCircleFilled
              className={`${styles.completionIconDone} ${styles.iconSize18}`}
              aria-label={strings.completed}
            />
          );
        }
        return null;
      }
      if (isCompleted) {
        return (
          <Tooltip content={strings.markNotStarted} relationship="label">
            <span onClick={handleToggleComplete} className={styles.iconButton}>
              <CheckmarkCircleFilled
                className={`${styles.completionIconDone} ${styles.iconSize18}`}
              />
            </span>
          </Tooltip>
        );
      }
      return (
        <Tooltip content={strings.markComplete} relationship="label">
          <span onClick={handleToggleComplete} className={styles.iconButton}>
            <CheckmarkCircleRegular
              className={`${styles.completionIcon} ${styles.iconSize18}`}
            />
          </span>
        </Tooltip>
      );
    };

    return (
      <Card className={cardClass} style={style} onClick={handleCardClick}>
        <Stack direction="vertical" gap="xs">
          {/* completion toggle · title · [priority] · [due date] */}
          <Stack direction="horizontal" alignItems="center" gap="s">
            {renderCompletionToggle()}

            <TypographyControl
              fontWeight={isCompleted ? undefined : "semibold"}
              fontSize="s"
              className={[
                styles.titleFlex,
                styles.titleTruncate,
                isCompleted ? styles.titleCompleted : undefined,
              ]
                .filter(Boolean)
                .join(" ")}
              block
            >
              {item.title}
            </TypographyControl>

            {/* Priority */}
            {renderPriorityIcon()}

            {/* Due date */}
            {dueDateDisplay && (
              <Stack direction="horizontal" alignItems="center" gap="xs">
                <CalendarLtrRegular
                  className={
                    dueDateDisplay.isOverdue
                      ? styles.icon12Danger
                      : styles.icon12Muted
                  }
                />
                <TypographyControl
                  fontSize="xs"
                  className={
                    dueDateDisplay.isOverdue
                      ? styles.dueDateOverdue
                      : styles.dueDateNormal
                  }
                >
                  {dueDateDisplay.text}
                </TypographyControl>
              </Stack>
            )}
          </Stack>

          {/* Notes preview */}
          {showNotes && item.notes && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              className={styles.notesPreview}
            >
              {item.notes}
            </TypographyControl>
          )}

          {/* Checklist progress bar */}
          {showChecklistProgress && checklistProgress && (
            <Stack direction="horizontal" alignItems="center" gap="s">
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
              >
                {checklistProgress.checked}/{checklistProgress.total}
              </TypographyControl>
              <ProgressBar
                value={checklistProgress.checked / checklistProgress.total}
                color={
                  checklistProgress.checked === checklistProgress.total
                    ? "success"
                    : "brand"
                }
                shape="rounded"
                className={styles.progressBar}
              />
            </Stack>
          )}

          {/*  assignees · context label · indicator badges */}
          {(showAssignees ||
            contextLabel ||
            item.isMyDay ||
            item.hasReminder ||
            item.hasRecurrence ||
            item.hasAttachments ||
            item.source) && (
            <Stack
              direction="horizontal"
              alignItems="center"
              gap="s"
              className={styles.wrapRow}
              marginTop="s"
            >
              {/* Assignee avatars */}
              {showAssignees && assigneesToShow.length > 0 && (
                <Stack direction="horizontal" alignItems="center" gap="xs">
                  {assigneesToShow.map((assignee) => {
                    const label = assignee.displayName ?? assignee.id;
                    const color: AvatarColor =
                      AVATAR_COLORS[
                        hashIndex(assignee.id, AVATAR_COLORS.length)
                      ];
                    return onRenderAssignee ? (
                      <React.Fragment key={assignee.id}>
                        {onRenderAssignee(assignee, label)}
                      </React.Fragment>
                    ) : (
                      <Tooltip
                        key={assignee.id}
                        content={label}
                        relationship="label"
                      >
                        <Avatar
                          name={label}
                          image={
                            assignee.imageUrl
                              ? { src: assignee.imageUrl }
                              : undefined
                          }
                          color={assignee.imageUrl ? undefined : color}
                          size={20}
                        />
                      </Tooltip>
                    );
                  })}
                  {assigneeOverflow > 0 && (
                    <Tooltip
                      content={`${assigneeOverflow} ${assigneeOverflow > 1 ? strings.moreAssignees : strings.moreAssignee}`}
                      relationship="label"
                    >
                      <Avatar
                        name={`+${assigneeOverflow}`}
                        color="neutral"
                        size={20}
                      />
                    </Tooltip>
                  )}
                </Stack>
              )}

              {/* Context label (list / plan / bucket) */}
              {contextLabel && (
                <Stack direction="horizontal" alignItems="center" gap="xs">
                  <FolderRegular className={styles.icon12Muted} />
                  <TypographyControl
                    fontSize="xs"
                    color={tokens.colorNeutralForeground3}
                  >
                    {contextLabel}
                  </TypographyControl>
                </Stack>
              )}

              {/* Indicator icons */}
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="xs"
                className={styles.indicatorSpacer}
              >
                {item.isMyDay && (
                  <Tooltip content={strings.inMyDay} relationship="label">
                    <span className={styles.iconInline}>
                      <WeatherSunnyRegular
                        className={`${styles.myDayIcon} ${styles.iconSize13}`}
                      />
                    </span>
                  </Tooltip>
                )}
                {item.hasReminder && (
                  <Tooltip content={strings.reminderSet} relationship="label">
                    <span className={styles.iconInline}>
                      <ClockRegular
                        className={`${styles.reminderIcon} ${styles.iconSize13}`}
                      />
                    </span>
                  </Tooltip>
                )}
                {item.hasRecurrence && (
                  <Tooltip content={strings.recurringTask} relationship="label">
                    <span className={styles.iconInline}>
                      <ArrowRepeatAllRegular
                        className={`${styles.recurrenceIcon} ${styles.iconSize13}`}
                      />
                    </span>
                  </Tooltip>
                )}
                {item.hasAttachments && (
                  <Tooltip
                    content={strings.hasAttachments}
                    relationship="label"
                  >
                    <span className={styles.iconInline}>
                      <AttachRegular
                        className={`${styles.attachIcon} ${styles.iconSize13}`}
                      />
                    </span>
                  </Tooltip>
                )}
              </Stack>

              {/* Source / provider badge */}
              {item.source && (
                <span
                  className={`${styles.sourceBadgeBase} ${styles[SOURCE_STYLE[item.source]]}`}
                >
                  <TypographyControl fontSize="xs">
                    {SOURCE_LABELS[item.source]}
                  </TypographyControl>
                </span>
              )}
            </Stack>
          )}

          {/* Categories */}
          {showCategories && item.categories && item.categories.length > 0 && (
            <Stack
              direction="horizontal"
              gap="xs"
              className={styles.wrapRow}
              marginTop="s"
            >
              {item.categories.map((cat) => {
                const slot = hashIndex(cat, 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
                const tagClass = styles[
                  `categoryTag${slot}` as keyof typeof styles
                ] as string;
                return (
                  <span key={cat} className={tagClass}>
                    <TypographyControl fontSize="xs">{cat}</TypographyControl>
                  </span>
                );
              })}
            </Stack>
          )}
        </Stack>
      </Card>
    );
  },
);

TaskCard.displayName = "TaskCard";
