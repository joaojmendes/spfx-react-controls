// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.
import type { IPerson } from './IPerson';
import type { IPeoplePage } from './IPeoplePage';
import type { IPeoplePageRequest } from './IPeoplePageRequest';

/** OrganizationChart custom-mode loading callbacks. */
export interface IOrganizationChartDataCallbacks {
  /**
   * Resolves one person's profile. `userId` undefined targets the default
   * focus person (the signed-in user in Graph terms). Resolve `undefined`
   * for expected misses (unknown user); reject with a typed
   * `IPeopleServiceError` for failures.
   */
  loadPerson(userId?: string): Promise<IPerson | undefined>;
  /** Resolves the direct manager; `undefined` for top of house. */
  loadManager(userId?: string): Promise<IPerson | undefined>;
  /** Resolves the manager chain above the person, most senior first. */
  loadManagerChain(userId?: string): Promise<IPerson[]>;
  /**
   * One page of direct reports. `page.pageToken` is a continuation token
   * previously returned by this callback (or the hook's own accumulation).
   */
  loadDirectReports(
    userId: string | undefined,
    page?: IPeoplePageRequest,
  ): Promise<IPeoplePage<IPerson>>;
  /** One page of peers (other direct reports of the same manager). */
  loadPeers(
    userId: string | undefined,
    page?: IPeoplePageRequest,
  ): Promise<IPeoplePage<IPerson>>;
}
