// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IPeoplePage, IPeoplePageRequest, IPeopleQuery } from './IPeoplePage';
import type { IPerson } from './IPerson';
import type { GraphCloudName } from '../utils/graph/graphNextLink';

/**
 * Data-mode contracts for the `OrganizationChart` and `CompanyDirectory`
 * controls (and their backing hooks). No provider objects, no factories:
 * a control/hook receives these flat props and resolves exactly one mode
 * at runtime, in this precedence order:
 *
 * 1. **custom** — `loadData` callbacks are supplied: the host owns all
 *   data resolution. Works with **no** SPFx context.
 * 2. **static** — `people` is supplied: data is served in memory through
 *   the shared static helpers (`staticPeople.ts`). Works with **no**
 *   SPFx context.
 * 3. **automatic** — neither of the above: Microsoft Graph data is loaded
 *   through the explicit `context` prop, falling back to the
 *   `SPFxControlsProvider` context. The SPFx context is required only in
 *   this mode.
 */

/** Which data mode a props object resolves to (see precedence above). */
export type TPeopleDataMode = 'custom' | 'static' | 'automatic';

/** OrganizationChart custom-mode loading callbacks. */
export interface IOrganizationChartDataCallbacks {
  /**
   * Resolves one person's profile. `userId` undefined targets the default
   * focus person (the signed-in user in Graph terms). Resolve `undefined`
   * for expected misses (unknown user); reject with a typed
   * `PeopleServiceError` for failures.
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

/**
 * CompanyDirectory custom-mode loading callbacks. Optional `loadPerson`
 * is used by the card action/person-card affordances when available.
 */
export interface ICompanyDirectoryDataCallbacks {
  /** One page of the directory for the given free-text/sort query. */
  loadPeople(query?: IPeopleQuery): Promise<IPeoplePage<IPerson>>;
  /** Lightweight free-text search (picker suggestions). */
  searchPeople(term: string, top?: number): Promise<IPerson[]>;
}

/** Data props shared by both hooks/controls (mode selection). */
export interface IPeopleDataModeProps<TCallbacks> {
  /**
   * Explicit SPFx context for automatic (Graph) mode. Falls back to the
   * `SPFxControlsProvider` context when omitted. Ignored in static and
   * custom modes.
   */
  context?: BaseComponentContext;
  /**
   * The Graph cloud the automatic mode targets; restricts
   * continuation-token origin validation to that cloud's host. Defaults
   * to `public`.
   */
  cloud?: GraphCloudName;
  /** Custom loading callbacks: highest-precedence (custom) mode. */
  loadData?: TCallbacks;
  /**
   * Statically supplied people (static mode). In-memory filtering,
   * sorting and pagination are applied through the shared static helpers.
   */
  people?: IPeople[];
}

/** Convenience alias used only in the declaration above. */
type IPeople = IPerson;

/** Data-mode props for the organization chart. */
export interface IOrganizationChartDataProps
  extends IPeopleDataModeProps<IOrganizationChartDataCallbacks> {
  /**
   * Default focus person (Graph object ID or UPN, or a static/custom
   * person id). Defaults to the signed-in user in automatic mode; in
   * static mode, the first entry of `people` when omitted.
   */
  startUserId?: string;
}

/** Data-mode props for the company directory. */
export interface ICompanyDirectoryDataProps
  extends IPeopleDataModeProps<ICompanyDirectoryDataCallbacks> {
  /**
   * Initial free-text filter applied before the user types. **Always**
   * treated as untrusted free text: automatic mode compiles it into an
   * escaped, allow-listed Graph `$filter` (there is no OData passthrough),
   * and static/custom modes match it against the same free-text fields.
   */
  initialFilter?: string;
  /** Initial server-side sort request (validated against the data mode's allow-list). */
  initialSort?: import('./IPeoplePage').IPeopleSort;
}

/**
 * Resolves the active data mode from flat props, applying the documented
 * precedence. Pure and shared by both hooks and the contract tests.
 */
export function resolvePeopleDataMode(
  props: IPeopleDataModeProps<unknown>,
): TPeopleDataMode {
  if (props.loadData) {
    return 'custom';
  }
  if (Array.isArray(props.people)) {
    return 'static';
  }
  return 'automatic';
}