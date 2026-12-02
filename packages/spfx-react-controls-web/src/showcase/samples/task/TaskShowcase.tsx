import React, { useState, useCallback, useRef } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  TaskCard,
  TaskCardSkeleton,
  TaskList,
  Stack,
} from '@spteck/spfx-react-controls';
import {
  taskCardBasicCode,
  taskCardCompleteCode,
  taskListCode,
} from '../../data/taskShowcaseCodeSamples';
import { taskCardProps, taskListProps } from '../../data/componentProps';
import { taskShowcaseItems } from '../../data/taskShowcaseData';
import type { ITaskItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 3;

export const TaskShowcase: React.FC = () => {
  const [selectedCardId, setSelectedCardId] = useState<string | undefined>(
    taskShowcaseItems[0].id,
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(taskShowcaseItems.filter((t) => t.status === 'completed').map((t) => t.id)),
  );

  // TaskList infinite-scroll demo state
  const [listItems, setListItems] = useState<ITaskItem[]>(() =>
    taskShowcaseItems.slice(0, PAGE_SIZE),
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [listSelectedId, setListSelectedId] = useState<string | undefined>();
  const isLoadingMoreRef = useRef(false);

  const handleCardClick = useCallback((item: ITaskItem) => {
    setSelectedCardId(item.id);
  }, []);

  const handleToggleComplete = useCallback((item: ITaskItem) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.add(item.id);
      }
      return next;
    });
  }, []);

  const handleListLoadMore = useCallback(() => {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setTimeout(() => {
      setListItems((currentItems) =>
        taskShowcaseItems.slice(0, currentItems.length + PAGE_SIZE),
      );
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }, 900);
  }, []);

  const patchedItems = (items: ITaskItem[]): ITaskItem[] =>
    items.map((item) => ({
      ...item,
      status: completedIds.has(item.id) ? 'completed' : item.status,
    }));

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Task"
        description="Generic task cards for to-do and task management views. Covers all common properties from apps like Microsoft To Do and Microsoft Planner: status, priority, due date, assignees, checklist progress, recurrence, reminders, categories, and more."
      />

      {/* Task Cards */}
      <ShowcaseSection
        title="Task Cards"
        description="Individual TaskCard components with status-based left border, completion toggle, priority icons, due date, assignee avatars, checklist progress bar, and category pills. Click the checkmark to toggle completion."
        code={taskCardBasicCode}
        properties={taskCardProps}
      >
        <Stack direction="vertical" gap="xs" style={{ maxWidth: 520 }}>
          {patchedItems(taskShowcaseItems).map((item) => (
            <TaskCard
              key={item.id}
              item={item}
              isSelected={item.id === selectedCardId}
              onClick={handleCardClick}
              onToggleComplete={handleToggleComplete}
              showNotes
              showCategories
              showAssignees
              showChecklistProgress
            />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* Skeleton */}
      <ShowcaseSection
        title="Task Card Skeleton"
        description="Loading skeletons while tasks are being fetched. Each skeleton variation matches the typical height of a fully populated TaskCard."
        code={taskCardCompleteCode}
      >
        <Stack direction="vertical" gap="xs" style={{ maxWidth: 520 }}>
          <TaskCardSkeleton count={4} />
        </Stack>
      </ShowcaseSection>

      {/* TaskList with infinite scroll */}
      <ShowcaseSection
        title="Task List (infinite scroll)"
        description="TaskList with a fixed-height scroll container and infinite scroll. Click 'Load more' (scroll to bottom) to fetch the next page of items."
        code={taskListCode}
        properties={taskListProps}
      >
        <Stack style={{ maxWidth: 520 }}>
          <TaskList
            items={patchedItems(listItems)}
            selectedId={listSelectedId}
            onClick={(item) => setListSelectedId(item.id)}
            onToggleComplete={handleToggleComplete}
            virtualizedHeight={420}
            enableInfiniteScroll
            onLoadMore={handleListLoadMore}
            hasNextPage={listItems.length < taskShowcaseItems.length}
            isLoadingMore={isLoadingMore}
            showNotes
            showCategories
            showAssignees
            showChecklistProgress
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
