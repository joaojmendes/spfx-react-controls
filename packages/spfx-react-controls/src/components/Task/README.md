# TaskList and TaskCard

`TaskCard` renders one task as a card with a completion toggle, title, priority, due date, notes,
checklist progress, assignees, and status indicators. `TaskList` renders a scrollable list of task
cards with loading, empty, and infinite-scroll states. The task model is provider-agnostic, so you
can map items from Microsoft To Do, Planner, GitHub, Jira, or other sources.

## Features

- Status accent color on the card; a task is treated as completed when `status` is `'completed'`
  or `percentComplete` is 100 or more.
- Overdue due dates (in the past, task not completed) are highlighted. Default date labels:
  Today, Yesterday, Tomorrow, a short weekday date within the next 7 days, otherwise a short date.
- Priority icons for `urgent`, `important` (also used when `isImportant` is `true`), and `low`.
- Checklist progress (`checked/total`) with a progress bar.
- Up to three assignee avatars plus an overflow count; `onRenderAssignee` replaces each avatar.
- Indicators for My Day, reminder, recurrence, and attachments, a context label (plan and bucket,
  or To Do list), a source badge (`TaskSource`), and colored category pills.
- Completion toggle when `onToggleComplete` is set; otherwise a read-only check mark on completed
  tasks.
- Card click calls `onClick`, or opens `webUrl` in a new tab when `onClick` is omitted.

## Usage

```tsx
import * as React from 'react';
import { TaskList, TaskSource, type ITaskItem } from '@spteck/spfx-react-controls';

const initialTasks: ITaskItem[] = [
  {
    id: 't1',
    title: 'Review Q3 budget proposal',
    notes: 'Align with the finance team before the board meeting on Friday.',
    status: 'inProgress',
    priority: 'urgent',
    dueDateTime: '2026-12-04T17:00:00Z',
    categories: ['Finance'],
    assignees: [
      { id: 'u1', displayName: 'Adele Vance' },
      { id: 'u2', displayName: 'Alex Wilber' },
    ],
    checklist: [
      { id: 'c1', title: 'Read executive summary', isChecked: true },
      { id: 'c2', title: 'Prepare questions', isChecked: false },
    ],
    planName: 'Q3 Planning',
    bucketName: 'Finance',
    source: TaskSource.Planner,
  },
  {
    id: 't2',
    title: 'Send weekly status update',
    status: 'notStarted',
    isMyDay: true,
    hasRecurrence: true,
    listName: 'Weekly routines',
    source: TaskSource.Todo,
  },
];

export const MyTasks: React.FC = () => {
  const [tasks, setTasks] = React.useState(initialTasks);
  const [selectedId, setSelectedId] = React.useState<string>();

  const toggleComplete = (task: ITaskItem): void =>
    setTasks((current) =>
      current.map((t): ITaskItem =>
        t.id === task.id
          ? { ...t, status: t.status === 'completed' ? 'notStarted' : 'completed' }
          : t,
      ),
    );

  return (
    <TaskList
      items={tasks}
      selectedId={selectedId}
      onClick={(task) => setSelectedId(task.id)}
      onToggleComplete={toggleComplete}
      virtualizedHeight={420}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/task`.

### Single card

```tsx
import { TaskCard } from '@spteck/spfx-react-controls';

<TaskCard item={initialTasks[0]} isSelected showNotes={false} />;
```

### Infinite scroll

```tsx
<TaskList
  items={tasks}
  virtualizedHeight={420}
  enableInfiniteScroll
  hasNextPage={hasNextPage}
  isLoadingMore={isLoadingMore}
  onLoadMore={loadNextPage}
/>;
```

`TaskList` shows `skeletonCount` skeleton cards below the list while `isLoadingMore` is `true`.

### Loading data from Microsoft Graph

The model maps from Microsoft To Do (`GET /me/todo/lists/{list-id}/tasks`) and Planner
(`GET /me/planner/tasks`). Both requests need the `Tasks.Read` delegated permission. To Do task
statuses use the same values as `TaskStatus`:

```tsx
import type { ITaskItem } from '@spteck/spfx-react-controls';
import { TaskSource } from '@spteck/spfx-react-controls';

interface IGraphTodoTask {
  id: string;
  title: string;
  status: 'notStarted' | 'inProgress' | 'completed' | 'waitingOnOthers' | 'deferred';
  importance: 'low' | 'normal' | 'high';
  body?: { content?: string; contentType?: string };
  dueDateTime?: { dateTime: string; timeZone: string };
  categories?: string[];
  isReminderOn?: boolean;
  hasAttachments?: boolean;
  recurrence?: object | null;
}

const toTaskItem = (task: IGraphTodoTask, listName: string): ITaskItem => ({
  id: task.id,
  title: task.title,
  notes: task.body?.contentType === 'text' ? task.body.content : undefined,
  status: task.status,
  priority: task.importance === 'high' ? 'important' : task.importance,
  dueDateTime: task.dueDateTime?.dateTime,
  categories: task.categories,
  hasReminder: task.isReminderOn,
  hasAttachments: task.hasAttachments,
  hasRecurrence: !!task.recurrence,
  listName,
  source: TaskSource.Todo,
});
```

## Props

### `TaskList`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ITaskItem[]` | — | **Required.** Tasks to render. |
| `selectedId` | `string` | — | ID of the highlighted task. |
| `onClick` | `(item: ITaskItem) => void` | — | Called when a card is clicked. When omitted, a click opens `item.webUrl` in a new tab. |
| `onToggleComplete` | `(item: ITaskItem) => void` | — | Called when a card's completion toggle is clicked. When omitted, cards show a read-only completion state. |
| `isLoadingData` | `boolean` | `false` | Shows the loading state while `items` is empty. |
| `isLoadingDataMessage` | `string` | Localized text | Text next to the spinner in the loading state. |
| `loadingSkeleton` | `React.ReactNode` | — | Rendered instead of the spinner in the loading state. |
| `noItemsMessage` | `React.ReactNode` | Localized "No tasks" | Empty-state content. A string is shown with an icon; other nodes are rendered as-is. |
| `enableInfiniteScroll` | `boolean` | `false` | Calls `onLoadMore` when the list is scrolled past 80%. |
| `onLoadMore` | `() => void` | — | Called to load the next page when `hasNextPage` is `true`. |
| `hasNextPage` | `boolean` | `false` | More tasks can be loaded. |
| `isLoadingMore` | `boolean` | `false` | A next-page request is in progress. |
| `skeletonCount` | `number` | `3` | Skeleton cards shown while `isLoadingMore` is `true`. |
| `showNotes` | `boolean` | `true` | Shows the notes preview on each card. |
| `showCategories` | `boolean` | `true` | Shows category pills on each card. |
| `showAssignees` | `boolean` | `true` | Shows assignee avatars on each card. |
| `showChecklistProgress` | `boolean` | `true` | Shows checklist progress on each card. |
| `onRenderAssignee` | `(assignee: ITaskAssignee, label: string) => React.ReactNode` | — | Custom assignee avatar, forwarded to every card. |
| `dateFormatter` | `(date: Date) => string` | — | Custom due-date formatter, forwarded to every card. |
| `virtualizedHeight` | `number \| string` | — | Fixed height of the scroll container. Needed for infinite scroll. |
| `className` | `string` | — | CSS class applied to the scroll container. |
| `style` | `React.CSSProperties` | — | Inline style applied to the scroll container. |

### `TaskCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `ITaskItem` | — | **Required.** Task to display. |
| `isSelected` | `boolean` | `false` | Highlights the card. |
| `onClick` | `(item: ITaskItem) => void` | — | Called when the card is clicked. When omitted, a click opens `item.webUrl` in a new tab. |
| `onToggleComplete` | `(item: ITaskItem) => void` | — | Called when the completion toggle is clicked. When omitted, completed tasks show a read-only check mark. |
| `showNotes` | `boolean` | `true` | Shows the notes preview. |
| `showCategories` | `boolean` | `true` | Shows category pills. |
| `showAssignees` | `boolean` | `true` | Shows assignee avatars. |
| `showChecklistProgress` | `boolean` | `true` | Shows checklist progress. |
| `onRenderAssignee` | `(assignee: ITaskAssignee, label: string) => React.ReactNode` | — | Custom renderer for each assignee. `label` is the display name, or the ID when there's no name. |
| `dateFormatter` | `(date: Date) => string` | Relative, locale-aware formatter | Formats `dueDateTime`. |
| `className` | `string` | — | CSS class applied to the card. |
| `style` | `React.CSSProperties` | — | Inline style applied to the card. |

### `TaskCardSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `5` | Number of skeleton cards. |

## Types

### `ITaskItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Task identifier. |
| `title` | `string` | **Required.** Task title. |
| `notes` | `string` | Notes preview text. |
| `status` | `TaskStatus` | Drives the card accent. Defaults to `'notStarted'` when omitted. |
| `priority` | `TaskPriority` | Drives the priority icon. `normal` shows no icon. |
| `percentComplete` | `number` | `100` or more marks the task as completed. |
| `dueDateTime` | `Date \| string` | Due date shown in the header. |
| `startDateTime`, `completedDateTime`, `createdDateTime` | `Date \| string` | Not displayed; carried with the item. |
| `assignees` | `ITaskAssignee[]` | People assigned to the task. |
| `checklist` | `ITaskChecklistItem[]` | Checklist items used for the progress indicator. |
| `categories` | `string[]` | Category pills. |
| `isImportant` | `boolean` | Shows the important priority icon. |
| `isMyDay` | `boolean` | Shows the My Day indicator. |
| `hasRecurrence` | `boolean` | Shows the recurrence indicator. |
| `hasReminder` | `boolean` | Shows the reminder indicator. |
| `hasAttachments` | `boolean` | Shows the attachment indicator. |
| `attachments` | `ITaskAttachment[]` | Not displayed; carried with the item. |
| `planName`, `bucketName` | `string` | Planner context label (`plan › bucket`). |
| `listName` | `string` | To Do list name, used as the context label when there's no plan or bucket. |
| `webUrl` | `string` | Opened on click when no `onClick` is set. |
| `source` | `TaskSource` | Shows a provider badge. |

### `ITaskAssignee`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Assignee identifier. |
| `displayName` | `string` | Name shown in the tooltip and initials. |
| `imageUrl` | `string` | Photo URL. Initials are shown when omitted. |

### `ITaskChecklistItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Item identifier. |
| `title` | `string` | **Required.** Item text. |
| `isChecked` | `boolean` | **Required.** Whether the item is done. |
| `orderHint` | `string` | Optional sort hint. |

### `ITaskAttachment`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Attachment identifier. |
| `name` | `string` | File or resource name. |
| `url` | `string` | URL to open or download the attachment. |

### `TaskStatus`, `TaskPriority`, and `TaskSource`

| Type | Values |
| --- | --- |
| `TaskStatus` | `'notStarted'`, `'inProgress'`, `'completed'`, `'deferred'`, `'waitingOnOthers'`, `'overdue'` |
| `TaskPriority` | `'low'`, `'normal'`, `'important'`, `'urgent'` |
| `TaskSource` (enum) | `Todo`, `Planner`, `GitHub`, `Jira`, `Asana`, `Trello`, `DevOps` |
