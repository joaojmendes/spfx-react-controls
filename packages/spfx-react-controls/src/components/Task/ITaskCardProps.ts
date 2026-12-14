import type React from 'react';
import type { ITaskItem, ITaskAssignee } from './ITaskItem';

/**
 * Props for `TaskCard`.
 */
export interface ITaskCardProps {
  /** The task data to display. */
  item: ITaskItem;

  /** When true the card renders with a selected/highlighted background. */
  isSelected?: boolean;

  /**
   * Called when the user clicks the card body.
   * If omitted and `item.webUrl` is set, the card opens the URL in a new tab.
   */
  onClick?: (item: ITaskItem) => void;

  /**
   * Called when the user clicks the completion toggle (checkbox icon in the
   * card header). Use this to mark the task complete or incomplete.
   */
  onToggleComplete?: (item: ITaskItem) => void;

  /** Whether to show the notes/description preview below the title. @default true */
  showNotes?: boolean;

  /** Whether to show the category pills. @default true */
  showCategories?: boolean;

  /** Whether to show the assignee avatar stack. @default true */
  showAssignees?: boolean;

  /** Whether to show the checklist progress indicator. @default true */
  showChecklistProgress?: boolean;

  /**
   * Custom renderer for assignee avatars.
   * Receives a single `ITaskAssignee` and its display label.
   */
  onRenderAssignee?: (assignee: ITaskAssignee, label: string) => React.ReactNode;

  /**
   * Custom date formatter applied to `dueDateTime`.
   * Defaults to a relative/locale-aware formatter (today → "Today", yesterday → "Yesterday", etc.).
   */
  dateFormatter?: (date: Date) => string;

  /** Additional CSS class applied to the root Card element. */
  className?: string;

  /** Inline style applied to the root Card element. */
  style?: React.CSSProperties;
}
