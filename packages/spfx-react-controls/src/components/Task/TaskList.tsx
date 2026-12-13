import React, { useCallback, useEffect, useRef } from "react";
import { Spinner, tokens } from "@fluentui/react-components";
import { TaskListAddRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { TaskCard } from "./TaskCard";
import { TaskCardSkeleton } from "./TaskCardSkeleton";
import type { ITaskItem } from "./ITaskItem";
import type { ITaskListProps } from "./ITaskListProps";
import { useTaskStrings } from "../../hooks/useLocalizationStrings";

/**
 * TaskList renders a scrollable, optionally infinite-scroll list of
 * `TaskCard` components. Prop naming mirrors `EmailList` / `ListView` so
 * both components can be driven by the same data-loading patterns.
 */
export const TaskList: React.FC<ITaskListProps> = React.memo(
  ({
    items,
    selectedId,
    onClick,
    onToggleComplete,
    isLoadingData = false,
    isLoadingDataMessage,
    loadingSkeleton,
    enableInfiniteScroll = false,
    onLoadMore,
    hasNextPage = false,
    isLoadingMore = false,
    skeletonCount = 3,
    noItemsMessage,
    showNotes = true,
    showCategories = true,
    showAssignees = true,
    showChecklistProgress = true,
    onRenderAssignee,
    dateFormatter,
    virtualizedHeight,
    className,
    style,
  }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef(false);
    const strings = useTaskStrings();
    const resolvedNoItemsMessage = noItemsMessage ?? strings.noTasks;
    const resolvedLoadingDataMessage =
      isLoadingDataMessage ?? strings.loadingTasks;

    const onLoadMoreRef = useRef(onLoadMore);
    onLoadMoreRef.current = onLoadMore;

    const handleScroll = useCallback(() => {
      if (
        !enableInfiniteScroll ||
        !hasNextPage ||
        isLoadingMore ||
        loadingRef.current
      )
        return;

      const container = scrollContainerRef.current;
      if (!container) return;

      if (
        container.scrollTop + container.clientHeight >=
        container.scrollHeight * 0.8
      ) {
        loadingRef.current = true;
        onLoadMoreRef.current?.();
      }
    }, [enableInfiniteScroll, hasNextPage, isLoadingMore]);

    useEffect(() => {
      if (!isLoadingMore) loadingRef.current = false;
    }, [isLoadingMore]);

    useEffect(() => {
      const container = scrollContainerRef.current;
      if (!container || !enableInfiniteScroll) return;
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }, [handleScroll, enableInfiniteScroll]);

    const handleClick = useCallback(
      (item: ITaskItem) => onClick?.(item),
      [onClick],
    );

    const handleToggleComplete = useCallback(
      (item: ITaskItem) => onToggleComplete?.(item),
      [onToggleComplete],
    );

    // ─ Loading state ───────────────────────────────────────────────────────

    if (isLoadingData && items.length === 0) {
      if (loadingSkeleton) return <>{loadingSkeleton}</>;
      return (
        <Stack justifyContent="center" alignItems="center" gap="m">
          <Spinner size="medium" />
          <TypographyControl fontSize="m">
            {resolvedLoadingDataMessage}
          </TypographyControl>
        </Stack>
      );
    }

    // ─ Empty state ─────────────────────────────────────────────────────────

    if (!isLoadingData && items.length === 0) {
      return (
        <Stack
          direction="vertical"
          alignItems="center"
          justifyContent="center"
          gap="s"
          padding="xxl"
        >
          {typeof resolvedNoItemsMessage === "string" ? (
            <>
              <TaskListAddRegular
                style={{
                  width: 40,
                  height: 40,
                  color: tokens.colorNeutralForeground4,
                }}
              />
              <TypographyControl
                fontSize="m"
                color={tokens.colorNeutralForeground3}
              >
                {resolvedNoItemsMessage}
              </TypographyControl>
            </>
          ) : (
            resolvedNoItemsMessage
          )}
        </Stack>
      );
    }

    // ─ List ────────────────────────────────────────────────────────────────

    return (
      <div
        ref={scrollContainerRef}
        className={className}
        style={{
          paddingTop: tokens.spacingVerticalS,
          paddingBottom: tokens.spacingVerticalS,
          overflowY: "auto",
          overflowX: "hidden",
          ...(virtualizedHeight ? { height: virtualizedHeight } : {}),
          ...style,
        }}
      >
        <Stack direction="vertical" gap="xs" padding="s">
          {items.map((item) => (
            <TaskCard
              key={item.id}
              item={item}
              isSelected={item.id === selectedId}
              onClick={onClick ? handleClick : undefined}
              onToggleComplete={
                onToggleComplete ? handleToggleComplete : undefined
              }
              showNotes={showNotes}
              showCategories={showCategories}
              showAssignees={showAssignees}
              showChecklistProgress={showChecklistProgress}
              onRenderAssignee={onRenderAssignee}
              dateFormatter={dateFormatter}
            />
          ))}

          {/* Skeleton cards while loading the next page */}
          {isLoadingMore && <TaskCardSkeleton count={skeletonCount} />}
        </Stack>
      </div>
    );
  },
);

TaskList.displayName = "TaskList";
