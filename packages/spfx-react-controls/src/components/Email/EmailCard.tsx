import React, { useCallback, useMemo } from "react";
import {
  Avatar,
  Card,
  Link,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  AttachRegular,
  FlagRegular,
  FlagFilled,
  CheckmarkCircleRegular,
  ArrowReplyRegular,
  ArrowForwardRegular,
  DocumentRegular,
  ErrorCircleRegular,
  ArrowDownRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useTimeZoneHelper } from "../../hooks/useTimeZoneHelper";
import { useEmailStrings } from "../../hooks/useLocalizationStrings";
import type { IEmailCardProps } from "./IEmailCardProps";
import { useEmailCardStyles } from "./useEmailCardStyles";

// Fluent UI Avatar color tokens cycle — one per palette slot, matching categoryTag0–7.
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

const DEFAULT_LOCALE =
  typeof navigator === "undefined" ? "en-US" : navigator.language;

/** Deterministic index derived from a string (sender name or address). */
function hashIndex(str: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

const getLocalDayStart = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseEmailDate = (value: string | Date | undefined): Date | undefined => {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const formatDefaultEmailDate = (
  date: Date,
  now: Date,
  convertToUserTimeZone: (date: Date) => Date,
  formatDate: (date: Date | string, formatString?: string) => string,
): string => {
  const localDate = convertToUserTimeZone(date);
  const localNow = convertToUserTimeZone(now);
  const todayStart = getLocalDayStart(localNow);
  const weekAgoStart = new Date(todayStart);
  weekAgoStart.setDate(weekAgoStart.getDate() - 7);

  const dayStart = getLocalDayStart(localDate);

  if (dayStart >= todayStart) {
    return formatDate(localDate, "p");
  }
  if (dayStart >= weekAgoStart) {
    return formatDate(localDate, "EEE");
  }
  return formatDate(localDate, "P");
};

const stripHtmlTags = (html: string): string => {
  try {
    const el = document.createElement("div");
    el.innerHTML = html;
    return (el.textContent ?? el.innerText ?? "").replace(/\s+/g, " ").trim();
  } catch {
    return html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
};

export const EmailCard: React.FC<IEmailCardProps> = React.memo(
  ({
    item,
    isSelected = false,
    onClick,
    onFlagToggle,
    onRenderAvatar,
    showPreview = true,
    showCategories = true,
    locale = DEFAULT_LOCALE,
    timeZone,
    dateFormatter,
    className,
    onOpen,
  }) => {
    const styles = useEmailCardStyles();
    const strings = useEmailStrings();
    const { convertToUserTimeZone, formatDate } = useTimeZoneHelper(
      timeZone,
      locale,
    );
    const isUnread = !item.isRead;

    const formattedDate = useMemo((): string | undefined => {
      const date = parseEmailDate(item.receivedDateTime ?? item.sentDateTime);
      if (!date) return undefined;
      if (dateFormatter) return dateFormatter(date);
      return formatDefaultEmailDate(
        date,
        new Date(),
        convertToUserTimeZone,
        formatDate,
      );
    }, [
      item.receivedDateTime,
      item.sentDateTime,
      dateFormatter,
      convertToUserTimeZone,
      formatDate,
    ]);

    const previewText = useMemo((): string | undefined => {
      if (item.preview) return item.preview;
      if (!item.body) return undefined;
      const plain =
        item.bodyType === "text" ? item.body : stripHtmlTags(item.body);
      return plain.slice(0, 300) || undefined;
    }, [item.preview, item.body, item.bodyType]);

    const senderDisplay = useMemo((): string => {
      if (item.isDraft) return strings.draft;
      if (!item.from) return strings.unknownSender;
      return item.from.name ?? item.from.address;
    }, [item.from, item.isDraft, strings.draft, strings.unknownSender]);

    const avatarColor = useMemo((): AvatarColor => {
      const key = item.from?.name ?? item.from?.address ?? senderDisplay;
      return AVATAR_COLORS[hashIndex(key, AVATAR_COLORS.length)];
    }, [item.from, senderDisplay]);

    const getCategoryTagClass = useCallback(
      (cat: string): string => {
        const slot = hashIndex(cat, 8) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
        const key = `categoryTag${slot}` as keyof typeof styles;
        return styles[key] as string;
      },
      [styles],
    );

    const getIconClass = useCallback(
      (iconClass?: string): string =>
        [styles.icon, iconClass].filter(Boolean).join(" "),
      [styles.icon],
    );

    const getIconWrapperClass = useCallback(
      (isInteractive: boolean): string =>
        [
          styles.iconWrapper,
          isInteractive ? styles.iconWrapperInteractive : undefined,
        ]
          .filter(Boolean)
          .join(" "),
      [styles.iconWrapper, styles.iconWrapperInteractive],
    );

    const onOpenClick = useCallback(
      (ev: React.MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();

        if (onOpen) {
          onOpen(item);
          return;
        }

        // Open the existing message in the web client when available.
        if (item.webLink) {
          window.open(item.webLink, "_blank", "noopener,noreferrer");
        }
      },
      [onOpen, item],
    );

    const handleCardClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (onClick) {
          const value = onClick(item);
          if (value) {
            isSelected = true;
          }
          return;
        }
      },
      [onClick],
    );

    const handleFlagClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onFlagToggle?.(item);
      },
      [onFlagToggle, item],
    );

    const renderFlag = (): React.ReactNode => {
      const { flagStatus = "notFlagged" } = item;

      if (flagStatus === "flagged") {
        return (
          <Tooltip content={strings.flaggedClickToUnflag} relationship="label">
            <span
              onClick={onFlagToggle ? handleFlagClick : undefined}
              className={getIconWrapperClass(!!onFlagToggle)}
            >
              <FlagFilled className={getIconClass(styles.flagActive)} />
            </span>
          </Tooltip>
        );
      }

      if (flagStatus === "complete") {
        return (
          <Tooltip content={strings.flagComplete} relationship="label">
            <span
              onClick={onFlagToggle ? handleFlagClick : undefined}
              className={getIconWrapperClass(!!onFlagToggle)}
            >
              <CheckmarkCircleRegular
                className={getIconClass(styles.flagComplete)}
              />
            </span>
          </Tooltip>
        );
      }

      // notFlagged — render interactive flag only when consumer provided the handler
      if (onFlagToggle) {
        return (
          <Tooltip content={strings.flagForFollowUp} relationship="label">
            <span
              onClick={handleFlagClick}
              className={getIconWrapperClass(true)}
            >
              <FlagRegular className={getIconClass(styles.flagInactive)} />
            </span>
          </Tooltip>
        );
      }

      return null;
    };

    const renderImportance = (): React.ReactNode => {
      if (item.importance === "high") {
        return (
          <Tooltip content={strings.highImportance} relationship="label">
            <span className={styles.iconWrapper}>
              <ErrorCircleRegular
                className={getIconClass(styles.importanceHigh)}
              />
            </span>
          </Tooltip>
        );
      }
      if (item.importance === "low") {
        return (
          <Tooltip content={strings.lowImportance} relationship="label">
            <span className={styles.iconWrapper}>
              <ArrowDownRegular
                className={getIconClass(styles.importanceLow)}
              />
            </span>
          </Tooltip>
        );
      }
      return null;
    };

    /*     const cardClass = [
      styles.card,
      isUnread ? styles.cardUnread : undefined,
      isSelected ? styles.cardSelected : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' '); */

    return (
      <Card
        appearance="subtle"
        selected={isSelected}
        className={className}
        onClick={handleCardClick}
        aria-label={`${senderDisplay}, ${item.subject ?? "(no subject)"}${formattedDate ? `, ${formattedDate}` : ""}`}
      >
        <Stack direction="vertical" gap="xs">
          <Stack direction="horizontal" alignItems="center" gap="s">
            {/* Unread dot */}
            {isUnread && (
              <div className={styles.unreadDot} aria-hidden="true" />
            )}

            {/* Sender avatar */}
            {onRenderAvatar ? (
              onRenderAvatar(item.from, senderDisplay)
            ) : (
              <Avatar
                name={senderDisplay}
                image={
                  item.from?.imageUrl ? { src: item.from.imageUrl } : undefined
                }
                color={item.from?.imageUrl ? undefined : avatarColor}
                size={28}
              />
            )}

            {/* Sender display name */}
            <TypographyControl
              fontWeight={isUnread ? "semibold" : undefined}
              fontSize="s"
              className={styles.senderText}
            >
              {senderDisplay}
            </TypographyControl>

            {/* Status/meta icon badges */}
            <span className={styles.badgeRow}>
              {(item.hasAttachments || (item.attachments?.length ?? 0) > 0) && (
                <Tooltip content={strings.hasAttachments} relationship="label">
                  <AttachRegular className={styles.icon} />
                </Tooltip>
              )}
              {item.isReply && (
                <Tooltip content={strings.reply} relationship="label">
                  <ArrowReplyRegular className={styles.icon} />
                </Tooltip>
              )}
              {item.isForward && (
                <Tooltip content={strings.forwarded} relationship="label">
                  <ArrowForwardRegular className={styles.icon} />
                </Tooltip>
              )}
              {item.isDraft && (
                <Tooltip content={strings.draft} relationship="label">
                  <DocumentRegular className={styles.icon} />
                </Tooltip>
              )}
              {renderImportance()}
              {renderFlag()}
            </span>

            {/* Timestamp */}
            {formattedDate && (
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
                className={styles.dateText}
              >
                {formattedDate}
              </TypographyControl>
            )}
          </Stack>
          <Tooltip
            content={strings.openEmailTooltip ?? strings.reply}
            relationship="label"
          >
            <Link
              onClick={onOpenClick}
              style={{
                textDecoration: "none",
                color: "inherit",
                width: "fit-content",
              }}
            >
              <TypographyControl
                fontWeight={isUnread ? "semibold" : undefined}
                fontSize="s"
                numberOfLines={1}
                block
                truncate
                color={
                  isUnread
                    ? `${tokens.colorBrandBackground} !important`
                    : undefined
                }
              >
                {item.subject?.trim() ?? "(no subject)"}
              </TypographyControl>
            </Link>
          </Tooltip>

          {showPreview && previewText && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              numberOfLines={2}
              block
              truncate
            >
              {previewText}
            </TypographyControl>
          )}

          {showCategories && (item.categories?.length ?? 0) > 0 && (
            <Stack
              direction="horizontal"
              gap="xs"
              className={styles.categoryRow}
            >
              {item.categories!.map((cat) => (
                <span key={cat} className={getCategoryTagClass(cat)}>
                  <TypographyControl fontSize="xs">{cat}</TypographyControl>
                </span>
              ))}
            </Stack>
          )}
        </Stack>
      </Card>
    );
  },
);

EmailCard.displayName = "EmailCard";
