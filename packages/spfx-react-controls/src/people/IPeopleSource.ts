// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';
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
 *    Graph data from `BaseComponentContext`, resolved in this order: the
 *    `context` prop, then the `SPFxControlsProvider` (`SPFxContext`).
 *
 * The three modes are **mutually exclusive at compile time**: each source
 * shape declares `never` on the properties belonging to the other modes,
 * so a configuration mixing `dataProvider` and `people` (or an automatic
 * source carrying either) is rejected — even through predeclared variables,
 * which bypass excess-property checks on object literals.
 */

/**
 * Optional SPFx context override for automatic (prop-free) mode.
 *
 * When omitted, automatic mode falls back to the `SPFxControlsProvider`
 * context (`useSPFxContext`). When both are unavailable, the control
 * surfaces a `PeopleServiceError` with code `context-unavailable`.
 */
export interface IOptionalSPFxContext {
  /** SPFx `BaseComponentContext`; falls back to `SPFxControlsProvider`. */
  context?: BaseComponentContext;
}

export interface IAutomaticPeopleSource extends IOptionalSPFxContext {
  /** Default focus person (Graph object ID or UPN); defaults to the signed-in user. */
  startUserId?: string;
  /** @internal Mode exclusivity — never set a provider in automatic mode. */
  dataProvider?: never;
  /** @internal Mode exclusivity — never pass static data in automatic mode. */
  people?: never;
}

export interface ICustomPeopleDataProviderSource<TProvider> extends IOptionalSPFxContext {
  dataProvider: TProvider;
  startUserId?: string;
  /** @internal Mode exclusivity — provider and static data are mutually exclusive. */
  people?: never;
}

export interface IStaticPeopleDataSource extends IOptionalSPFxContext {
  /** Statically supplied people; paging/filtering happen in memory. */
  people: IPerson[];
  /**
   * Optional override for directory queries against `people`
   * (custom search/ranking). When omitted, a default in-memory
   * implementation over `people` is used.
   */
  queryPeople?: (query?: IPeopleQuery) => Promise<IPeoplePage<IPerson>>;
  startUserId?: string;
  /** @internal Mode exclusivity — provider and static data are mutually exclusive. */
  dataProvider?: never;
}

/**
 * Data-source shapes for a control, parameterized by the provider
 * capabilities the control requires.
 *
 * Capability checking is purely structural: passing a provider that lacks
 * the required methods (e.g. a directory-only provider to the OrganizationChart)
 * is a compile-time error, and a provider implementing both capability
 * interfaces works in both controls.
 */
export type TPeopleSource<TProvider extends { getPerson: unknown }> =
  | IAutomaticPeopleSource
  | ICustomPeopleDataProviderSource<TProvider>
  | IStaticPeopleDataSource;

/**
 * OrganizationChart data source: the `dataProvider` must be an
 * {@link IOrganizationDataProvider} (manager/direct-report/peer navigation).
 * A directory-only provider is rejected structurally.
 */
export type IOrganizationControlSource = TPeopleSource<IOrganizationDataProvider>;

/**
 * CompanyDirectory data source: the `dataProvider` must be an
 * {@link IPeopleDirectoryProvider} (directory query/search). An
 * organization-only provider is rejected structurally.
 */
export type ICompanyDirectoryControlSource = TPeopleSource<IPeopleDirectoryProvider>;

/**
 * Provider-agnostic union — only used by contract-agnostic helpers and
 * shared internals; prefer {@link IOrganizationControlSource} and
 * {@link ICompanyDirectoryControlSource} for public control props.
 */
export type IPeopleSource = TPeopleSource<{ getPerson: unknown }>;

/** True when an externally supplied provider takes precedence. */
export function hasCustomProvider(
  source: IPeopleSource & { dataProvider?: { getPerson: unknown } },
): source is ICustomPeopleDataProviderSource<{ getPerson: unknown }> {
  return Boolean(source.dataProvider);
}

/** True when statically supplied data takes precedence (no custom provider). */
export function hasStaticPeople(
  source: IPeopleSource,
): source is IStaticPeopleDataSource {
  return !hasCustomProvider(source) && Array.isArray((source as IStaticPeopleDataSource).people);
}