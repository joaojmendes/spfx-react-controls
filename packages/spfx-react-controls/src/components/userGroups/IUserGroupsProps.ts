import type { IGroupMembership } from './IGroupMembership';

/**
 * Props for the standalone UserGroups component.
 *
 * All data is supplied by the consumer — the component itself performs no
 * network requests, authentication, or paging logic.
 */
export interface IUserGroupsProps {
  /** Groups to display in the grid. */
  groups: IGroupMembership[];

  /** Show skeleton loader while the initial data is being fetched. */
  isLoading?: boolean;

  /** Indicates that a "load more" request is in progress. */
  isLoadingMore?: boolean;

  /** Whether another page of data is available (enables infinite scroll). */
  hasNextPage?: boolean;

  /** Called by the grid when it needs the next page of data. */
  onLoadMore?: () => void;

  /**
   * Called when the user clicks a row.
   * The default behaviour (open group in portal / Teams) is the consumer's
   * responsibility — the component emits this event and does nothing else.
   */
  onRowClick?: (group: IGroupMembership) => void;

  /** Error message to display instead of the grid. */
  error?: string;

  /**
   * Fixed pixel height for the virtualized scrollable area.
   * Defaults to 600.
   */
  virtualizedHeight?: number;

  /** Optional CSS class applied to the root element. */
  className?: string;
}
