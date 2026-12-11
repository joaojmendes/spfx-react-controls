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
}

export interface ICustomPeopleDataProviderSource<TProvider> extends IOptionalSPFxContext {
  dataProvider: TProvider;
  startUserId?: string;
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
}

/**
 * Data-source shapes for a control, parameterized by the (branded) provider
 * type the control accepts.
 *
 * Controls must accept only the generic matching their capability: passing a
 * directory-only provider to an organization-shaped control (or vice-versa)
 * is a compile-time error, enforced through the control brands below.
 */
export type TPeopleSource<TProvider extends { getPerson: unknown }> =
  | IAutomaticPeopleSource
  | ICustomPeopleDataProviderSource<TProvider>
  | IStaticPeopleDataSource;

/**
 * OrganizationChart data source: organization-capable providers only.
 * A plain `IPeopleDirectoryProvider` (no direct reports/peers) is rejected
 * because it is not assignable to {@link IOrganizationalPeopleProvider}.
 */
export type IOrganizationControlSource = TPeopleSource<IOrganizationalPeopleProvider>;

/**
 * CompanyDirectory data source: directory-capable providers only.
 * A provider must additionally expose the directory brand; an
 * organization-shaped object without it is rejected.
 */
export type ICompanyDirectoryControlSource = TPeopleSource<IDirectoryPeopleProvider>;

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

// ── Per-control compile-time provider guards ──────────────────────────────
// Public prop types in IControlProps.ts intersect `TPeopleSource<T…>` with a
// branded `dataProvider` constraint so that `IOrganizationChartProps`
// rejects directory-only providers and `ICompanyDirectoryProps` rejects
// providers lacking organization capabilities. The branded types below are
// the canonical constraints; when the controls are implemented they must
// intersect these same constraints.

/**
 * Provider brands mixed into host-supplied providers so that the two
 * control prop types can reject each other's providers at compile time.
 *
 * These declarations are ambient (the symbols never exist at runtime).
 * Controls (Phase A.3+) brand providers through their own runtime
 * factories; the types below are the compile-time contract those factories
 * produce. Because the brands are structurally unique (module-scoped
 * `unique symbol`s), a directory-only provider is not assignable to
 * `IOrganizationalPeopleProvider` and vice-versa — a plain structural
 * literal cannot silently satisfy both.
 */
declare const brandOrganizationProvider: unique symbol;
declare const brandDirectoryProvider: unique symbol;

/** `IOrganizationDataProvider` branded for the OrganizationChart control. */
export type IOrganizationalPeopleProvider = IOrganizationDataProvider & {
  readonly [brandOrganizationProvider]: true;
};

/** `IPeopleDirectoryProvider` branded for the CompanyDirectory control. */
export type IDirectoryPeopleProvider = IPeopleDirectoryProvider & {
  readonly [brandDirectoryProvider]: true;
};