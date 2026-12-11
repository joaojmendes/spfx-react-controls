// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type * as React from 'react';
import type { PeopleServiceError } from './PeopleServiceError';
import type { IPerson } from './IPerson';
import type {
  ICompanyDirectoryControlSource,
  IOrganizationControlSource,
} from './IPeopleSource';

/** Contact deep-link actions available on person cards. */
export type PersonCardActionName = 'chat' | 'mail' | 'call' | 'video' | 'linkedin';

/** Per-action override; `false` hides the action, a function replaces it. */
export type IPersonCardActions = Partial<
  Record<PersonCardActionName, boolean | ((person: IPerson) => void)>
>;

/** Imperative handle exposed through `ref` for host-driven refresh. */
export interface IPeopleControlHandle {
  /** Re-runs the active data load (replaces the widget `refresh` action). */
  refresh: () => Promise<void>;
  /** Drops cached data for a person (all persons when omitted). */
  clearCache: (userId?: string) => Promise<void>;
}

/**
 * Common error surface shared by both controls' props. The data-source
 * part of the props is control-specific (organization vs. directory
 * providers); see {@link IOrganizationChartProps} and
 * {@link ICompanyDirectoryProps}.
 */
export interface IPeopleControlCommonProps {
  /** Called whenever a provider surfaces a failure the control cannot recover from. */
  onError?: (error: PeopleServiceError) => void;
}

/**
 * @deprecated Kept for Phase-A.2 compatibility; was provider-agnostic and
 * accepted any provider. Use {@link IOrganizationControlSource} /
 * {@link ICompanyDirectoryControlSource} for per-control data sources.
 */
export type IPeopleControlSourceProps = import('./IPeopleSource').IPeopleSource &
  IPeopleControlCommonProps;

/**
 * PROPOSED public props — `OrganizationChart` control (no UI implementation
 * in this phase).
 */
export type IOrganizationChartProps = IOrganizationControlSource & {
  /** Called whenever a provider surfaces a failure the control cannot recover from. */
  onError?: (error: PeopleServiceError) => void;
} & {
  /** Default focus person beyond `startUserId`; uncontrolled once the user picks. */
  initialUserId?: string;
  /** Direct reports / peers page size. Defaults to 20. */
  defaultPageSize?: number;
  /** Render the multi-level manager chain above the focal person. Defaults to `true`. */
  showManagerChain?: boolean;
  /** Render the peers section. Defaults to `true`. */
  showPeers?: boolean;
  /** Render the employee picker to change the focal person. Defaults to `true`. */
  showPicker?: boolean;
  /** Maximum rendered height (CSS value); host webparts typically set this. */
  height?: string | number;
  /** Additional class on the root element. */
  className?: string;
  /** Override the focal/branch person card rendering. */
  renderPersonCard?: (person: IPerson) => React.ReactNode;
  /** Fired when the focal person changes (undefined when the picker is cleared). */
  onUserSelect?: (person: IPerson | undefined) => void;
  /** Per-action person-card overrides. */
  actions?: IPersonCardActions;
  /** Localization overrides; falls back to the library strings. */
  strings?: Partial<OrganizationChartStrings>;
};

/**
 * PROPOSED public props — `CompanyDirectory` control (no UI implementation
 * in this phase).
 */
export type ICompanyDirectoryProps = ICompanyDirectoryControlSource &
  IPeopleControlCommonProps & {
    /** Initial layout. Defaults to `'grid'`. */
    defaultLayout?: 'grid' | 'list';
    /** Page size for infinite/detailed paging. Defaults to 20. */
    pageSize?: number;
  /** Enable infinite scroll paging in grid/list. Defaults to `true`. */
  enableInfiniteScroll?: boolean;
  /** Pre-search filter/OData expression applied before the user types. */
  initialFilter?: string;
  /** Hide the search toolbar. Defaults to `false`. */
  hideSearch?: boolean;
  /** Hide the layout toggle. Defaults to `false`. */
  hideLayoutToggle?: boolean;
  /** Maximum rendered height (CSS value). */
  height?: string | number;
  /** Additional class on the root element. */
  className?: string;
  /** Override person card rendering in the grid view. */
  renderPersonCard?: (person: IPerson) => React.ReactNode;
  /** Fired when a person is activated (card click or row double-click). */
  onPersonClick?: (person: IPerson) => void;
  /** Per-action person-card overrides. */
  actions?: IPersonCardActions;
  /** Localization overrides; falls back to the library strings. */
  strings?: Partial<CompanyDirectoryStrings>;
};

/**
 * Localizable strings for `OrganizationChart`. Integrated into the library
 * localization defaults (`localization/ILibraryStrings`) in a later phase.
 */
export interface OrganizationChartStrings {
  title: string;
  searchEmployeePlaceholder: string;
  noDirectReportsMessage: string;
  noPeersMessage: string;
  loadingMessage: string;
}

/**
 * Localizable strings for `CompanyDirectory`. Integrated into the library
 * localization defaults (`localization/ILibraryStrings`) in a later phase.
 */
export interface CompanyDirectoryStrings {
  title: string;
  searchEmployees: string;
  searching: string;
  showingSearchResultsFor: string;
  noUsersMessage: string;
  loadingMessage: string;
}