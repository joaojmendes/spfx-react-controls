// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeoplePage, IPeoplePageRequest } from './IPeoplePage';
import type { IPeopleProfileProvider } from './IPeopleProfileProvider';
import type { IPerson } from './IPerson';

/**
 * Hierarchy-capable read operations consumed by the `OrganizationChart`
 * control. Extends `IPeopleProfileProvider` with the manager/direct-report
 * navigation the chart needs to render focus, chain, and branches lazily.
 */
export interface IOrganizationDataProvider extends IPeopleProfileProvider {
  /**
   * One page of a person's direct reports.
   * @param userId - Stable person identifier; defaults to the current user.
   * @param page - Continuation token / page size for lazy loading.
   */
  getDirectReports(
    userId?: string,
    page?: IPeoplePageRequest,
  ): Promise<IPeoplePage<IPerson>>;

  /**
   * One page of a person's peers (other direct reports of the same manager,
   * excluding the person themselves). Resolves with an empty page when the
   * person has no manager.
   */
  getPeers(userId?: string, page?: IPeoplePageRequest): Promise<IPeoplePage<IPerson>>;

  /**
   * Total number of direct reports of a person. Resolves `0` when unknown
   * or when the person has none.
   */
  getTotalDirectReports?(userId?: string): Promise<number>;

  /**
   * Lightweight check whether a person has at least one direct report,
   * for decisions to render an expand affordance.
   */
  hasDirectReports?(userId: string): Promise<boolean>;
}