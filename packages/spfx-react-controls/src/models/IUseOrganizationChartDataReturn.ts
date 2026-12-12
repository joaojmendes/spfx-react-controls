// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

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
   * path). Empty for top-of-house users.
   */
  managers: IPerson[];
  /** `true` while a focal load or refresh is in flight. */
  isLoading: boolean;
  /** Typed error of the last failed operation; cleared on success. */
  error: IPeopleServiceError | undefined;
  /**
   * Loads the focal person with their manager, manager chain and the first
   * page of direct reports. Pass `userId` to focus another person, or
   * `undefined` to return to the default focus (signed-in user in
   * automatic mode; first entry of `people` in static mode).
   */
  selectUser(userId?: string): Promise<void>;
  /** Re-runs the last successful `selectUser` (refresh). */
  refresh(): Promise<void>;
  /**
   * Loads the given (or last successful) user's direct reports page.
   * `pageToken` continues the previous page. Peers of `userId` (or the
   * focal person when omitted).
   */
  loadMoreDirectReports(userId?: string, pageToken?: string): Promise<IPeoplePage<IPerson> | undefined>;
  /** Loads one page of `userId`'s peers (or the focal person's). */
  loadMorePeers(userId?: string, pageToken?: string): Promise<IPeoplePage<IPerson> | undefined>;
}