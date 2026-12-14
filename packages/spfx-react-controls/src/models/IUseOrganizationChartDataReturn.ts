// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IOrganizationNode } from './IOrganizationNode';
import type { IPerson } from './IPerson';
import type { IPeoplePage } from './IPeoplePage';
import type { IPeopleServiceError } from './IPeopleServiceError';

/**
 * Return value of the organization-chart data hook
 * (`useOrganizationChartData`).
 *
 * Every operation returns `undefined` for expected misses (unknown user,
 * top of house, no peers) and surfaces failures as a typed
 * {@link IPeopleServiceError} through `error`; a miss is never an error.
 */
export interface IUseOrganizationChartDataReturn {
  /** The focal person once loaded; `undefined` while loading or on a miss. */
  person: IPerson | undefined;
  /**
   * Direct manager of `person` (`undefined` for top of house). Not loaded
   * until the first `selectUser` — the chart renders focus-first.
   */
  manager: IPerson | undefined;
  /**
   * Full manager chain above `person`, most senior first (the breadcrumb
   * path). Empty for top-of-house users. In automatic mode each member
   * carries its `totalDirectReports` count (source-widget behavior).
   */
  managers: IPerson[];
  /**
   * Chart-root node for `person` (`undefined` before the first focus loads
   * or on a miss): the focal person plus their manager chain and direct
   * report facts. Mirrors the source widget's `organizationTree`.
   */
  organizationTree?: IOrganizationNode;
  /**
   * Total direct reports of the focal person (automatic mode), `0` when
   * not yet loaded or on a miss. Mirrors the source widget's count.
   */
  totalDirectReports: number;
  /** `true` while a focal load or refresh is in flight. */
  isLoading: boolean;
  /** Typed error of the last failed operation; cleared on success. */
  error: IPeopleServiceError | undefined;
  /**
   * Loads the focal person with their manager and full manager chain.
   * Pass `userId` to focus another person (object id or UPN), or
   * `undefined` to return to the default focus (signed-in user in
   * automatic mode; first entry of `people` in static mode).
   */
  selectUser(userId?: string): Promise<void>;
  /** Re-runs the last `selectUser` target (refresh). */
  refresh(): Promise<void>;
  /**
   * Loads one page of the given user's direct reports; `userId` falls back
   * to the focal person (or the signed-in user when nothing is selected
   * yet). Pass `pageToken` from a previous page to continue; the default
   * page size is clamped to Graph's maximum and defaults server-side.
   */
  loadMoreDirectReports(userId?: string, pageToken?: string, pageSize?: number): Promise<IPeoplePage<IPerson> | undefined>;
  /** Loads one page of `userId`'s peers (or the focal person's). */
  loadMorePeers(userId?: string, pageToken?: string, pageSize?: number): Promise<IPeoplePage<IPerson> | undefined>;
}