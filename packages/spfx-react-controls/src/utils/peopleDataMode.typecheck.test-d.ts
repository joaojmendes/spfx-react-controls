// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Compile-time contract tests for the flat People data-mode props and the
 * mode resolver (`peopleDataMode.ts`). Included by `tsconfig.typecheck.json`
 * only; the main build ignores `*.test-d.ts`.
 *
 * `@ts-expect-error` marks the invalid combinations: compilation fails if
 * TypeScript ever stops rejecting them.
 */
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IPerson } from '../models/IPerson';
import type { IPeopleDataModeProps } from '../models/IPeopleDataModeProps';
import type { TPeopleDataMode } from '../models/TPeopleDataMode';
import type { IOrganizationChartDataCallbacks } from '../models/IOrganizationChartDataCallbacks';
import type { ICompanyDirectoryDataCallbacks } from '../models/ICompanyDirectoryDataCallbacks';
import { resolvePeopleDataMode } from './peopleDataMode';

// ── Valid combinations ────────────────────────────────────────────────────

// Automatic Graph mode: a context is all that is required.
const automatic: IPeopleDataModeProps<unknown> = {
  context: undefined as unknown as BaseComponentContext,
};

// Static mode: a typed people array.
const staticMode: IPeopleDataModeProps<IOrganizationChartDataCallbacks> = {
  people: [
    {
      id: 'u1',
      displayName: 'Ana',
      userPrincipalName: 'ana@contoso.com',
    } satisfies IPerson,
  ],
};

// Custom mode: typed callbacks, no context required.
const custom: IPeopleDataModeProps<IOrganizationChartDataCallbacks> = {
  loadData: {
    loadPerson: async () => undefined,
    loadManager: async () => undefined,
    loadManagerChain: async () => [],
    loadDirectReports: async () => ({ items: [], hasMore: false }),
    loadPeers: async () => ({ items: [], hasMore: false }),
  },
};

// CompanyDirectory custom mode: `searchPeople` is optional by contract.
const directoryCustom: IPeopleDataModeProps<ICompanyDirectoryDataCallbacks> = {
  loadData: {
    loadPeople: async () => ({ items: [] as IPerson[], hasMore: false }),
  },
};

// ── Resolver return type ──────────────────────────────────────────────────

const mode: TPeopleDataMode = resolvePeopleDataMode(automatic);
const literalUnion: 'automatic' | 'static' | 'custom' = mode;
void literalUnion;
void automatic;
void staticMode;
void custom;
void directoryCustom;

// ── Invalid combinations (must NOT compile) ───────────────────────────────

const badPeople: IPeopleDataModeProps<IOrganizationChartDataCallbacks> = {
  // @ts-expect-error — `people` must hold IPerson, not arbitrary strings.
  people: ['not-a-person'],
};

const badCallbacks: IPeopleDataModeProps<ICompanyDirectoryDataCallbacks> = {
  loadData: {
    // @ts-expect-error — an OrganizationChart callback set is not a
    // CompanyDirectory callback set (`loadPerson` is not `loadPeople`).
    loadPerson: async () => undefined,
    loadManager: async () => undefined,
    loadManagerChain: async () => [],
    loadDirectReports: async () => ({ items: [] as IPerson[], hasMore: false }),
    loadPeers: async () => ({ items: [] as IPerson[], hasMore: false }),
  },
};

// @ts-expect-error — unknown props must be rejected (no excess property).
const badProp: IPeopleDataModeProps<unknown> = { dataSource: 'anything' };

void badPeople;
void badCallbacks;
void badProp;