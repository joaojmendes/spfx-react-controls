// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IPeoplePage } from './IPeoplePage';
import type { IPerson } from './IPerson';

/** Props of the migrated OrganizationChart Graph-API hook. */
export interface IUseOrganizationChartGraphAPIProps {
  /**
   * SPFx context used to obtain the Microsoft Graph client. When omitted
   * the hook falls back to the `SPFxControlsProvider` context; without
   * either, every operation throws `Context not available` (source
   * behavior).
   */
  context?: BaseComponentContext;
}

/**
 * Return value of the migrated OrganizationChart Graph-API hook — the
 * source widget's original operation set, with the widget's record shapes
 * mapped onto the library `IPerson` / `IPeoplePage` contracts.
 */
export interface IUseOrganizationChartGraphAPIReturn {
  /** Single-user profile read (extended projection), photo URL enriched. */
  getUserProfile: (userId?: string) => Promise<IPerson>;
  /** Direct manager (`undefined` at top of house — an expected 404 miss). */
  getUserManager: (userId?: string) => Promise<IPerson | undefined>;
  /**
   * Full manager chain via `$expand=manager($levels=max)`, ordered most
   * senior first, each member carrying its direct-report count.
   */
  getAllManagers: (userId?: string) => Promise<IPerson[]>;
  /**
   * Total direct-report count (`GET .../directReports/$count`); 0 for
   * expected misses or failures, mirroring the source hook.
   */
  getTotalDirectReports: (userId?: string) => Promise<number>;
  /** One page of direct reports; `nextPageToken` is Graph's `@odata.nextLink`. */
  getUserDirectReports: (
    userId?: string,
    pageSize?: number,
    nextPageToken?: string,
  ) => Promise<IPeoplePage<IPerson> & { directReports: IPerson[] }>;
  /**
   * One page of peers: the *target person's* manager's direct reports
   * minus the target person; `totalCount` is the collection count minus
   * the subject.
   */
  getUserPeers: (
    userId?: string,
    pageSize?: number,
    nextPageToken?: string,
  ) => Promise<IPeoplePage<IPerson> & { peers: IPerson[] }>;
  /** Whether Microsoft Graph returns at least one direct report. */
  hasDirectReports: (userId: string) => Promise<boolean>;
  /** Profile photo as a base64 data URL (`undefined` when unavailable). */
  getUserPhoto: (userId?: string) => Promise<string | undefined>;
  /**
   * Directory user search (source `searchUsers`): an OData filter when the
   * term already is one, otherwise a `startswith` filter over display name,
   * UPN and mail. Search results carry the source widget photo URL.
   */
  searchUsers: (searchTerm: string, top?: number) => Promise<IPerson[]>;
  /**
   * Paginated `/users` collection (source `getUsers`): continuation-token
   * paging, optional server-side sort/filter. `nextPageToken` is Graph's
   * `@odata.nextLink`.
   */
  getUsers: (
    pageToken?: string,
    pageSize?: number,
    filter?: string,
    sortColumn?: string,
    sortDirection?: 'ascending' | 'descending',
  ) => Promise<IPeoplePage<IPerson> & { users: IPerson[] }>;
}
