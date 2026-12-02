export const taskCardBasicCode = `
import React, { useState, useCallback } from 'react';
import { TaskCard, TaskSource } from '@spteck/spfx-react-controls';
import type { ITaskItem } from '@spteck/spfx-react-controls';

const items: ITaskItem[] = [
  {
    id: 't1',
    title: 'Review Q3 budget proposal',
    notes: 'Align with finance team before the board meeting on Friday.',
    status: 'inProgress',
    priority: 'urgent',
    dueDateTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // yesterday → overdue
    isMyDay: true,
    hasReminder: true,
    categories: ['Finance', 'Meetings'],
    assignees: [
      { id: 'u1', displayName: 'Alice Martin', imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg' },
      { id: 'u2', displayName: 'Bob Chen' },
    ],
    checklist: [
      { id: 'c1', title: 'Read executive summary', isChecked: true },
      { id: 'c2', title: 'Compare with last quarter', isChecked: true },
      { id: 'c3', title: 'Prepare questions', isChecked: false },
    ],
    planName: 'Q3 Planning',
    bucketName: 'Finance',
    webUrl: 'https://example.com/tasks/t1',
    source: TaskSource.Planner,
  },
  {
    id: 't2',
    title: 'Design new onboarding flow',
    notes: 'Reduce friction in the first-run experience. See Figma file for reference.',
    status: 'notStarted',
    priority: 'important',
    isImportant: true,
    dueDateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    categories: ['Design', 'UX'],
    assignees: [
      { id: 'u3', displayName: 'Carol Nakamura' },
      { id: 'u4', displayName: 'Dave Osei' },
      { id: 'u5', displayName: 'Eve Williams' },
      { id: 'u6', displayName: 'Frank Garcia' }, // overflow → "+1"
    ],
    hasAttachments: true,
    listName: 'Product Backlog',
    webUrl: 'https://example.com/tasks/t2',
    source: TaskSource.Todo,
  },
  {
    id: 't3',
    title: 'Send weekly status update to stakeholders',
    status: 'completed',
    percentComplete: 100,
    completedDateTime: new Date(),
    categories: ['Communications'],
    hasRecurrence: true,
    hasReminder: true,
    listName: 'Weekly Routines',
    webUrl: 'https://example.com/tasks/t3',
    source: TaskSource.Todo,
  },
  // ... more items
];

export const TaskCardDemo: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | undefined>(items[0].id);
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(items.filter((t) => t.status === 'completed').map((t) => t.id)),
  );

  const handleToggle = useCallback((item: ITaskItem) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.has(item.id) ? next.delete(item.id) : next.add(item.id);
      return next;
    });
  }, []);

  const patchedItems = items.map((item) => ({
    ...item,
    status: completedIds.has(item.id) ? 'completed' : item.status,
  }));

  return (
    <>
      {patchedItems.map((item) => (
        <TaskCard
          key={item.id}
          item={item}
          isSelected={item.id === selectedId}
          onClick={(item) => setSelectedId(item.id)}
          onToggleComplete={handleToggle}
          showNotes
          showCategories
          showAssignees
          showChecklistProgress
        />
      ))}
    </>
  );
};
`.trim();

export const taskCardCompleteCode = `
import { TaskCardSkeleton } from '@spteck/spfx-react-controls';

// Show loading skeletons while tasks are being fetched
<TaskCardSkeleton count={4} />
`.trim();

export const taskListCode = `
import React, { useState, useCallback, useRef } from 'react';
import { TaskList } from '@spteck/spfx-react-controls';
import type { ITaskItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 3;
const allItems: ITaskItem[] = [/* full list of task items */];

export const TaskListDemo: React.FC = () => {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ITaskItem[]>(() => allItems.slice(0, PAGE_SIZE));
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const isLoadingMoreRef = useRef(false);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setTimeout(() => {
      setPage((prev) => {
        const nextPage = prev + 1;
        setItems(allItems.slice(0, nextPage * PAGE_SIZE));
        return nextPage;
      });
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }, 900);
  }, []);

  return (
    <TaskList
      items={items}
      selectedId={selectedId}
      onClick={(item) => setSelectedId(item.id)}
      onToggleComplete={(item) => void('toggled', item.id)}
      virtualizedHeight={420}
      enableInfiniteScroll
      onLoadMore={handleLoadMore}
      hasNextPage={items.length < allItems.length}
      isLoadingMore={isLoadingMore}
      showNotes
      showCategories
      showAssignees
      showChecklistProgress
    />
  );
};
`.trim();
