import type React from "react";
import type { IRecentlyUsedItem } from "./IRecentlyUsedItem";

export interface IRecentlyUsedInsightsProps {
  /** Items to display. Pass an empty array to show the empty state. */
  items?: IRecentlyUsedItem[];

  /** Shows the skeleton loader when true. */
  isLoading?: boolean;
  /// Shows the skeleton loader for the "load more" action when true. Only relevant if hasNextPage is also true.
  isLoadingMore?: boolean;

  /** Error message displayed instead of the list. */
  error?: string;

  /** Called when the user clicks Retry on the error state. */
  onRetry?: () => void;

  /** Optional header title rendered above the list. When omitted the header is not shown. */
  title?: string;

  hasNextPage?: boolean;
  /// Called when the user scrolls to the end of the list and hasNextPage is true.
  onLoadMore?: () => void;

  virtualizedHeight?: number; // height in pixels for the virtualized list, required when hasNextPage is true
  /** Called when the user clicks an item card. */
  onItemClick?: (item: IRecentlyUsedItem) => void;

  /**
   * Message shown when items is an empty array and isLoading is false.
   * @default Localised string from the active language bundle.
   */
  noItemsMessage?: string;

  /**
   * Maximum number of skeleton cards to show while loading.
   * @default 6
   */
  skeletonCount?: number;

  /** Optional CSS class applied to the root container. */
  className?: string;

  /** Optional inline style applied to the root container. */
  style?: React.CSSProperties;

  /**
   * Locale code used for date formatting (e.g. 'en-US', 'pt-PT').
   * @default navigator.language
   */
  locale?: string;

  /**
   * IANA timezone identifier used for date formatting (e.g. 'America/New_York').
   * @default Intl.DateTimeFormat().resolvedOptions().timeZone
   */
  timeZone?: string;

  // row height in pixels for the virtualized list. Default is 72px, which fits the card design. Adjust if you use a custom renderItem that requires more/less space.
  virtualizedItemSize?: number;
}
