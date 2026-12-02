import type React from 'react';
import type { ILicense } from './ILicenseInfo';

export interface IMyLicensesProps {
  /**
   * Array of license items to display.
   * Accepts any licenses — Microsoft 365, Adobe, GitHub, custom SaaS, etc.
   */
  licenses?: ILicense[];

  /** Shows the skeleton loader when true. */
  isLoading?: boolean;

  /** Error message to display instead of the list. */
  error?: string;

  /** Called when the user clicks Retry on the error state. */
  onRetry?: () => void;

  /**
   * Message shown when licenses is an empty array and isLoading is false.
   * @default "No licenses found."
   */
  noItemsMessage?: string;

  /** Called when the user clicks a license row. */
  onRowClick?: (item: ILicense) => void;

  /** Optional CSS class applied to the root container. */
  className?: string;

  /** Optional inline style applied to the root container. */
  style?: React.CSSProperties;
  /**
   * Array of column IDs that should be visible by default.
   * @default ALL_COLUMN_IDS
   */
  defaultVisibleColumnIds?: string[];

  // ─ Infinite scroll ────────────────────────────────────────────────────

  /** Enable scroll-based infinite loading. @default false */
  enableInfiniteScroll?: boolean;

  /** Called when the user scrolls past 80% of the container. Requires enableInfiniteScroll. */
  onLoadMore?: () => void;

  /** Whether more pages of licenses are available. @default false */
  hasNextPage?: boolean;

  /** Whether a next-page fetch is in progress. @default false */
  isLoadingMore?: boolean;

  /**
   * Fixed pixel height for the scrollable container.
   * Required for infinite scroll to work — without it there is no scroll overflow.
   */
  virtualizedHeight?: number;

  /** Show columns selector */
  showColumnSelector?: boolean;
}
