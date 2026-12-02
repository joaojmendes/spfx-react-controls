import type React from 'react';
import type { ITaskItem, ITaskAssignee } from './ITaskItem';

/**
 * Props for `TaskList` — a scrollable, optionally infinite-scroll list of
 * `TaskCard` components.
 *
 * Prop naming mirrors `EmailList` / `ListView` so both components can be
 * driven by the same data-loading patterns.
 */
export interface ITaskListProps {
  /** Array of task items to render. */
  items: ITaskItem[];

  /** ID of the currently selected task (highlights the matching card). */
  selectedId?: string;

  /**
   * Called when the user clicks a task card.
   * If omitted, clicking a card opens `item.webUrl` in a new tab.
   */
  onClick?: (item: ITaskItem) => void;

  /**
   * Called when the completion toggle is clicked on a card.
   * Omit if you don't need inline completion from the list.
   */
  onToggleComplete?: (item: ITaskItem) => void;

  // ─ Loading / empty states ────────────────────────────────────────────────

  /** True while the initial page of data is loading. @default false */
  isLoadingData?: boolean;

  /** Message shown next to the spinner during initial load. @default 'Loading…' */
  isLoadingDataMessage?: string;

  /**
   * Custom skeleton element rendered instead of the spinner during initial load.
   * Useful when you want a full-height skeleton layout.
   */
  loadingSkeleton?: React.ReactNode;

  /** Number of skeleton cards to show while loading more pages. @default 3 */
  skeletonCount?: number;

  /** Message (string or JSX) shown when `items` is empty after loading. @default 'No tasks' */
  noItemsMessage?: React.ReactNode;

  // ─ Infinite scroll ───────────────────────────────────────────────────────

  /** Enable scroll-based infinite loading. @default false */
  enableInfiniteScroll?: boolean;

  /** Called when the user scrolls near the bottom and `hasNextPage` is true. */
  onLoadMore?: () => void;

  /** True when more pages of data are available for `onLoadMore`. @default false */
  hasNextPage?: boolean;

  /** True while a next-page fetch is in progress. @default false */
  isLoadingMore?: boolean;

  // ─ Card-level display controls ───────────────────────────────────────────

  /** Whether each card shows the notes/description preview. @default true */
  showNotes?: boolean;

  /** Whether each card shows category pills. @default true */
  showCategories?: boolean;

  /** Whether each card shows the assignee avatar stack. @default true */
  showAssignees?: boolean;

  /** Whether each card shows the checklist progress indicator. @default true */
  showChecklistProgress?: boolean;

  /**
   * Custom renderer for assignee avatars (forwarded to every `TaskCard`).
   */
  onRenderAssignee?: (assignee: ITaskAssignee, label: string) => React.ReactNode;

  /**
   * Custom date formatter forwarded to every `TaskCard`.
   */
  dateFormatter?: (date: Date) => string;

  // ─ Layout ────────────────────────────────────────────────────────────────

  /**
   * Fixed height for the scroll container (in pixels).
   * Required for infinite scroll to work — without it the container has no
   * scroll overflow.
   */
  virtualizedHeight?: number | string;

  /** Additional CSS class applied to the scroll container. */
  className?: string;

  /** Inline style applied to the scroll container. */
  style?: React.CSSProperties;
}
