import type React from 'react';
import type { IEmailItem } from './IEmailItem';
import type { IEmailCardProps } from './IEmailCardProps';

/**
 * Props for the `EmailList` component.
 *
 * Naming and behaviour intentionally mirrors `IListViewProps` so the two
 * components can be used interchangeably in data-loading patterns.
 */
export interface IEmailListProps {
  /** Items to render. Append new pages to trigger incremental re-renders. */
  items: IEmailItem[];

  /**
   * Currently selected item id.
   * The matching card receives the `isSelected` highlight.
   */
  selectedId?: string;
/** Called when the user opens the email (e.g., clicks the subject line). §*/
  onOpen?: (item: IEmailItem) => void;

  /**
   * Called when the user clicks a card body.
   */
  onClick?: (item: IEmailItem) => boolean  ;

  /**
   * Called when the user clicks the flag icon on a card.
   * When omitted, the flag icon is non-interactive.
   */
  onFlagToggle?: (item: IEmailItem) => void;

  // ─ Initial load ────────────────────────────────────────────────────────

  /** Show loading state for the initial fetch (replaces the list entirely). Default: false. */
  isLoadingData?: boolean;

  /** Text shown next to the spinner when `isLoadingData` is true and no `loadingSkeleton` is provided. */
  isLoadingDataMessage?: string;

  /** Custom skeleton component shown while `isLoadingData` is true. */
  loadingSkeleton?: React.ReactNode;

  // ─ Infinite scroll ──────────────────────────────────────────────────────

  /** Enable scroll-based infinite loading. Default: false. */
  enableInfiniteScroll?: boolean;

  /** Called when the user scrolls near the bottom of the list. */
  onLoadMore?: () => void;

  /** Whether more pages are available. Default: false. */
  hasNextPage?: boolean;

  /** Whether a subsequent page is currently being fetched. Shows skeleton cards below the list. Default: false. */
  isLoadingMore?: boolean;

  /**
   * Number of skeleton placeholder cards shown when `isLoadingMore` is true.
   * Default: 3.
   */
  skeletonCount?: number;

  // ─ Empty state ──────────────────────────────────────────────────────────

  /**
   * Content rendered when `items` is empty and the list is not loading.
   * Pass a string for a simple message or a ReactNode for a custom layout.
   * Defaults to a "No emails" message.
   */
  noItemsMessage?: string | React.ReactNode;

  // ─ Card props ───────────────────────────────────────────────────────────

  /**
   * Custom avatar renderer forwarded to every `EmailCard`.
   * @see IEmailCardProps.onRenderAvatar
   */
  onRenderAvatar?: IEmailCardProps['onRenderAvatar'];

  /** Show the preview text on every card. Default: true. */
  showPreview?: boolean;

  /** Show category chips on every card. Default: true. */
  showCategories?: boolean;

  /** Locale used for date formatting on every card (default: browser locale). */
  locale?: string;

  /** IANA time-zone identifier used for date formatting on every card (default: browser timezone). */
  timeZone?: string;

  /**
   * Custom date formatter forwarded to every `EmailCard`.
   * When provided, it overrides the built-in locale/timeZone formatter.
   * @see IEmailCardProps.dateFormatter
   */
  dateFormatter?: IEmailCardProps['dateFormatter'];

  // ─ Container ────────────────────────────────────────────────────────────

  /** Fixed height for the scroll container (optional). Required for infinite scroll. */
  virtualizedHeight?: number | string;

  /** Additional CSS class applied to the scroll container. */
  className?: string;

  /** Inline styles applied to the scroll container. */
  style?: React.CSSProperties;
}
