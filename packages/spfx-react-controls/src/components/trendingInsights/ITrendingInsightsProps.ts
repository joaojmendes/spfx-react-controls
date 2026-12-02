import type React from 'react';
import type { ITrendingItem } from './ITrendingItem';

export interface ITrendingInsightsProps {
  /** List of trending items to display */
  items?: ITrendingItem[];
  /** Show skeleton loading state */
  isLoading?: boolean;
  /** Error message to display instead of the list */
  error?: string;
  /** Called when the user clicks the Retry button on error state */
  onRetry?: () => void;
  /** Optional header title rendered above the list. When omitted the header is not shown. */
  title?: string;
    /// Shows the skeleton loader for the "load more" action when true. Only relevant if hasNextPage is also true.
  isLoadingMore?: boolean;
  /** Called when an item card is clicked; falls back to window.open(item.url) */
  onItemClick?: (item: ITrendingItem) => void;
  /** Message shown when items is empty. @default Localised string from the active language bundle. */
  noItemsMessage?: string;
  /** Number of skeleton cards to show while loading. @default 6 */
  skeletonCount?: number;
  /** When true, shows "Trending score: X" on each card that has a weight. @default false */
  showTrendingScore?: boolean;
  /** Extra CSS class applied to the root element */
  className?: string;
  /** Inline styles applied to the root element */
  style?: React.CSSProperties;
   // row height in pixels for the virtualized list. Default is 72px, which fits the card design. Adjust if you use a custom renderItem that requires more/less space.
  virtualizedItemSize?: number;
   hasNextPage?: boolean;
  /// Called when the user scrolls to the end of the list and hasNextPage is true.
  onLoadMore?: () => void;
    virtualizedHeight?: number; // height in pixels for the virtualized list, required when hasNextPage is true 
}
