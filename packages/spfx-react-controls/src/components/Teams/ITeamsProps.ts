import type { ITeam } from './ITeam';

/**
 * Props for the standalone Teams component.
 *
 * All data is supplied by the consumer — the component itself performs no
 * network requests, authentication, or paging logic.
 */
export interface ITeamsProps {
  /** Teams to display in the grid. */
  teams: ITeam[];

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
   * Navigation (e.g. opening the team in Microsoft Teams) is the consumer's
   * responsibility — the component emits this event and does nothing else.
   */
  onRowClick?: (team: ITeam) => void;

  /** Error message to display instead of the grid. */
  error?: string;

  /**
   * Fixed pixel height for the virtualized scrollable area.
   * @default 600
   */
  virtualizedHeight?: number;

  /** Optional CSS class applied to the root element. */
  className?: string;
}
