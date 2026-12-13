/**
 * Status of a task — maps to values used by MS To-Do, Planner and most
 * other task managers.
 */
export type TaskStatus =
  | 'notStarted'
  | 'inProgress'
  | 'completed'
  | 'deferred'
  | 'waitingOnOthers'
  | 'overdue'; // not a real status, but used to indicate dueDateTime < now

/**
 * Priority of a task.
 * - `low` / `normal` / `important` / `urgent` map to MS To-Do's importance levels
 *   and cover Planner's numeric priority range (0 = urgent, 1 = important,
 *   3 = medium/normal, 5 = low).
 */
export type TaskPriority = 'low' | 'normal' | 'important' | 'urgent';

/**
 * Identifies the originating task management system.
 * Displayed as a small provider badge on the card so users can tell at a
 * glance where a task comes from when items from multiple sources are mixed
 * in the same list.
 *
 * @example
 * ```ts
 * import { TaskSource } from '@spteck/spfx-react-controls';
 * const item: ITaskItem = { id: '1', title: 'Fix bug', source: TaskSource.GitHub };
 * ```
 */
export enum TaskSource {
  /** Microsoft To Do */
  Todo = 'todo',
  /** Microsoft Planner */
  Planner = 'planner',
  /** GitHub Issues */
  GitHub = 'github',
  /** Jira */
  Jira = 'jira',
  /** Asana */
  Asana = 'asana',
  /** Trello */
  Trello = 'trello',
  /** Azure DevOps Work Items */
  DevOps = 'devops',
}

/**
 * A person assigned to (or associated with) a task.
 */
export interface ITaskAssignee {
  /** Unique identifier for the person. */
  id: string;
  /** Display name shown in the avatar/tooltip. */
  displayName?: string;
  /** Profile photo URL. When omitted the Avatar shows initials. */
  imageUrl?: string;
}

/**
 * A single checklist item within a task (subtask).
 */
export interface ITaskChecklistItem {
  /** Unique identifier within the task's checklist. */
  id: string;
  /** Text / label for this checklist item. */
  title: string;
  /** Whether this item has been checked off. */
  isChecked: boolean;
  /** Optional sort hint (used by Planner). */
  orderHint?: string;
}

/**
 * A lightweight reference to an attachment.
 */
export interface ITaskAttachment {
  /** Attachment identifier. */
  id?: string;
  /** File or resource display name. */
  name?: string;
  /** URL to open or download the attachment. */
  url?: string;
}

/**
 * Provider-agnostic task item data model.
 *
 * Covers the common superset of properties found in:
 * - **Microsoft To Do** (importance, isMyDay, reminderDateTime, categories, recurrence…)
 * - **Microsoft Planner** (percentComplete, bucketName, planName, assignees array…)
 * - **GitHub Issues** (assignees, labels/categories, webUrl…)
 * - **Jira / Asana** (priority, assignees, attachments, checklist…)
 *
 * All fields except `id` and `title` are optional so the card degrades
 * gracefully regardless of which fields the data source exposes.
 */
export interface ITaskItem {
  /** Unique task identifier. */
  id: string;

  /** Task title / subject — the primary line shown on the card. */
  title: string;

  /** Rich or plain-text description / notes body. */
  notes?: string;

  /**
   * Completion / workflow status.
   * Drives the left-border accent color and status badge.
   */
  status?: TaskStatus;

  /**
   * Task priority.
   * Drives an icon and color in the card header row.
   */
  priority?: TaskPriority;

  /**
   * Percentage complete (0–100). Used by Planner for progress bars.
   * When 100 the card is treated as completed even if `status` is not set.
   */
  percentComplete?: number;

  /** When the task is due. Displayed in the header row; turns red when overdue. */
  dueDateTime?: Date | string;

  /** When work on the task started / is scheduled to start. */
  startDateTime?: Date | string;

  /** When the task was completed. */
  completedDateTime?: Date | string;

  /** When the task was created. */
  createdDateTime?: Date | string;

  /** People assigned to this task. Shown as stacked avatars (max 3 + overflow). */
  assignees?: ITaskAssignee[];

  /** Checklist sub-items. Progress shown as "checked / total" text. */
  checklist?: ITaskChecklistItem[];

  /**
   * Category / label tags. Rendered as coloured pills using the same
   * 8-slot palette as EmailCard categories.
   */
  categories?: string[];

  /**
   * True when the task has been starred / added to the Important list
   * (Microsoft To Do "importance = high" shortcut).
   */
  isImportant?: boolean;

  /**
   * True when the task is in the "My Day" list (Microsoft To Do).
   * Shown as a sun indicator on the card.
   */
  isMyDay?: boolean;

  /** True when the task has an active recurrence rule. */
  hasRecurrence?: boolean;

  /** True when a reminder is set for this task. */
  hasReminder?: boolean;

  /** Quick flag — show a paperclip icon without loading the full attachment list. */
  hasAttachments?: boolean;

  /** Full attachment list. */
  attachments?: ITaskAttachment[];

  /**
   * Planner bucket (column) the task belongs to.
   * Shown as secondary context below the title.
   */
  bucketName?: string;

  /**
   * Planner plan the task belongs to.
   * Shown together with bucketName when present.
   */
  planName?: string;

  /**
   * Microsoft To Do list the task belongs to.
   * Shown as secondary context below the title.
   */
  listName?: string;

  /** URL to open the task in its native app (Planner, To Do, Jira, etc.). */
  webUrl?: string;

  /**
   * Identifies the originating task management system (e.g. `'planner'`, `'todo'`, `'github'`).
   * When set, a small provider badge is rendered on the card.
   */
  source?: TaskSource;
}
