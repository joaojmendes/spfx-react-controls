// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IOrganizationDataProvider } from './IOrganizationDataProvider';
import type { IPeopleDirectoryProvider } from './IPeopleDirectoryProvider';
import type { IPeoplePage, IPeopleQuery } from './IPeoplePage';
import type { IPerson } from './IPerson';

/**
 * Data-source resolution shared by both controls, following the same
 * prop-precedence convention as the existing `PeoplePicker` (context vs.
 * custom search provider). Exactly one source is active per control
 * instance, resolved in this precedence order:
 *
 * 1. **provider** — `dataProvider` is supplied: the host owns all data
 *    resolution (custom Graph wrapper, remote API, tests, mocks…).
 * 2. **data** — `people` (and optionally `queryPeople`) is supplied: static
 *    data is served through an in-memory provider; no SPFx context needed.
 * 3. **automatic** — neither of the above: the control loads Microsoft
 *    Graph data from `BaseComponentContext` (prop or `SPFxControlsProvider`).
 */
export interface IAutomaticPeopleSource {
  /** Default focus person (Graph object ID or UPN); defaults to the signed-in user. */
  startUserId?: string;
}

export interface ICustomPeopleDataProviderSource {
  dataProvider: IOrganizationDataProvider | IPeopleDirectoryProvider;
  startUserId?: string;
}

export interface IStaticPeopleDataSource {
  /** Statically supplied people; paging/filtering happen in memory. */
  people: IPerson[];
  /**
   * Optional override for directory queries against `people`
   * (custom search/ranking). When omitted, a default in-memory
   * implementation over `people` is used.
   */
  queryPeople?: (query?: IPeopleQuery) => Promise<IPeoplePage<IPerson>>;
  startUserId?: string;
}

/** Union of the three data-source shapes (mode omitted → automatic). */
export type IPeopleSource =
  | IAutomaticPeopleSource
  | ICustomPeopleDataProviderSource
  | IStaticPeopleDataSource;

/** True when an externally supplied provider takes precedence. */
export function hasCustomProvider(
  source: IPeopleSource & { dataProvider?: unknown },
): source is ICustomPeopleDataProviderSource {
  return Boolean(source.dataProvider);
}

/** True when statically supplied data takes precedence (no custom provider). */
export function hasStaticPeople(
  source: IPeopleSource,
): source is IStaticPeopleDataSource {
  return !hasCustomProvider(source) && Array.isArray((source as IStaticPeopleDataSource).people);
}