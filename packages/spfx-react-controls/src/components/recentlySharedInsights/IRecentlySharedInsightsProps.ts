import type React from 'react';
import type { IRecentlySharedItem, IRecentlySharedUser } from './IRecentlySharedItem';

export interface IRecentlySharedInsightsProps {
  /** Items to display. Map from any data source before passing. */
  items?: IRecentlySharedItem[];
  /** Shows animated skeleton cards while data is loading. */
  isLoading?: boolean;
  /// Shows the skeleton loader for the "load more" action when true. Only relevant if hasNextPage is also true.
  isLoadingMore?: boolean;
  /** Error message to display in place of the list. */
  error?: string;
  /** Called when the user clicks the Retry button in the error state. */
  onRetry?: () => void;
  /** Optional header title rendered above the list. When omitted the header is not shown. */
  title?: string;
   hasNextPage?: boolean;
  /// Called when the user scrolls to the end of the list and hasNextPage is true.
  onLoadMore?: () => void;

  virtualizedHeight?: number; // height in pixels for the virtualized list, required when hasNextPage is true
  /** Called when the user clicks an item card. */
  /** Called when the user clicks a card. Falls back to opening item.url in a new tab. */
  onItemClick?: (item: IRecentlySharedItem) => void;
  /** Message shown when items is an empty array. @default Localised string from the active language bundle. */
  noItemsMessage?: string;
  /** Number of skeleton cards to show while loading. @default 6 */
  skeletonCount?: number;
  /**
   * Custom render function for each avatar in the sharedWith list.
   * Receives the user and its index. Return any ReactNode — e.g. a custom avatar component.
   * When omitted the default Fluent UI AvatarGroupItem is rendered.
   */
  renderAvatar?: (user: IRecentlySharedUser, index: number) => React.ReactNode;
  /** Maximum number of avatars to show inline before an overflow count badge. @default 5 */
  maxAvatars?: number;
  className?: string;
  style?: React.CSSProperties;
  /// Locale code for date formatting (e.g. 'en-US'). @default navigator.language
      locale?: string;
    // IANA timezone identifier for date formatting (e.g. 'America/New_York'). @default Intl.DateTimeFormat().resolvedOptions().timeZone
      timeZone?: string;
      // row height in pixels for the virtualized list. Default is 72px, which fits the card design. Adjust if you use a custom renderItem that requires more/less space.
  virtualizedItemSize?: number;
}
