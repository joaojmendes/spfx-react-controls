// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Compile-time regression tests for the People provider contracts
 * (Phase A.2.2 — structural capability checking).
 *
 * These files are type-checked by `npm run type-check` via
 * `tsconfig.typecheck.json` (`*.test-d.ts` excluded from the runtime build).
 * Any assignment that must fail is wrapped in `// @ts-expect-error`: if the
 * contract stops rejecting the invalid combination, tsc reports the unused
 * suppression and the build fails.
 */

import type { IOrganizationDataProvider } from './IOrganizationDataProvider';
import type { IPeopleDirectoryProvider } from './IPeopleDirectoryProvider';
import type { IPeopleProfileProvider } from './IPeopleProfileProvider';
import type {
  IOrganizationChartProps,
  ICompanyDirectoryProps,
} from './IControlProps';

/** A provider implementing both capability interfaces (works in both controls). */
interface IFullProvider extends IOrganizationDataProvider, IPeopleDirectoryProvider {}

declare const fullProvider: IFullProvider;
declare const orgProvider: IOrganizationDataProvider;
declare const dirProvider: IPeopleDirectoryProvider;
declare const profileProvider: IPeopleProfileProvider;

// ── Positive: valid combinations ──────────────────────────────────────────

/** Organization control accepts organization providers. */
const validOrgProps: IOrganizationChartProps = {
  dataProvider: orgProvider,
  startUserId: 'user-id',
  showPeers: true,
};

/** Directory control accepts directory providers. */
const validDirProps: ICompanyDirectoryProps = {
  dataProvider: dirProvider,
  context: undefined,
  defaultLayout: 'list',
};

/** A dual-capability provider works in both controls. */
const validOrgWithFull: IOrganizationChartProps = { dataProvider: fullProvider };
const validDirWithFull: ICompanyDirectoryProps = { dataProvider: fullProvider };

/** Both controls accept automatic mode (no provider), optionally with a context. */
const validAutoOrgProps: IOrganizationChartProps = {};
const validAutoDirProps: ICompanyDirectoryProps = { startUserId: 'upn' };

/** Both controls accept static people data. */
const validStaticProps: IOrganizationChartProps = { people: [] };

/** Both controls accept an explicit SPFx context in automatic mode. */
declare const spfxContext: import('@microsoft/sp-component-base').BaseComponentContext;
const validContextProps: IOrganizationChartProps = { context: spfxContext };

// ── Negative: invalid combinations (must fail to compile) ─────────────────

// A directory-only provider lacks getDirectReports/getPeers.
// @ts-expect-error directory provider lacks organization capabilities
const invalidOrgProps: IOrganizationChartProps = { dataProvider: dirProvider };

// An organization-only provider lacks getPeople/searchPeople.
// @ts-expect-error organization provider lacks directory capabilities
const invalidDirProps: ICompanyDirectoryProps = { dataProvider: orgProvider };

// A bare profile provider satisfies neither control.
// @ts-expect-error profile provider lacks any control capability
const invalidOrgProps2: IOrganizationChartProps = { dataProvider: profileProvider };
// @ts-expect-error profile provider lacks any control capability
const invalidDirProps2: ICompanyDirectoryProps = { dataProvider: profileProvider };

// Object literals missing required provider methods are rejected too.
// @ts-expect-error missing organization methods
const invalidOrgLiteral: IOrganizationChartProps = { dataProvider: { getPerson: undefined } };

// Unknown prop keys are rejected (props are exact intersections).
// @ts-expect-error `showPeers` is not a directory control prop
const invalidExtraProp: ICompanyDirectoryProps = { showPeers: true };

// ── Negative: predeclared variables (bypass excess-property checks) ───────
//
// Object-literal-only tests can be weakened by excess-property checking;
// these combinations are assigned through variables so the union members
// themselves must match — the mutual-exclusivity `never` properties and
// structural capability checks are what reject them.

// Mixed source: provider AND static data at the same time.
declare const mixedOrgSource: { dataProvider: IOrganizationDataProvider; people: never[] };
// @ts-expect-error provider and static data are mutually exclusive
const invalidMixedOrg: IOrganizationChartProps = mixedOrgSource;
// @ts-expect-error provider and static data are mutually exclusive (even widened to IPerson[])
const invalidMixedOrg2: IOrganizationChartProps = {
  ...mixedOrgSource,
  people: [] as import('./IPerson').IPerson[],
};
// @ts-expect-error provider and static data are mutually exclusive in directory mode
const invalidMixedDir: ICompanyDirectoryProps = {
  dataProvider: dirProvider,
  people: [] as import('./IPerson').IPerson[],
};

// Automatic mode must not carry provider or static data.
declare const autoWithProvider: { context?: never; dataProvider: IPeopleDirectoryProvider };
// @ts-expect-error automatic mode cannot supply a dataProvider
const invalidAutoWithProvider: IOrganizationChartProps = autoWithProvider;

// Incompatible capability, predeclared variable: a directory-only provider
// variable (never an inline literal) is still rejected by the org control.
declare const orgSourceConfig: { dataProvider: IOrganizationDataProvider };
declare const dirSourceConfig: { dataProvider: IPeopleDirectoryProvider };
// @ts-expect-error directory provider lacks organization capabilities
const invalidOrgFromVar: IOrganizationChartProps = dirSourceConfig;
// @ts-expect-error organization provider lacks directory capabilities
const invalidDirFromVar: ICompanyDirectoryProps = orgSourceConfig;

// ── Compile-time assertions ───────────────────────────────────────────────

/** `expectAssignable`-style assertion without extra dependencies. */
type ExpectAssignable<TTarget, TSource extends TTarget> = TSource;

type _OrgFromOrg = ExpectAssignable<IOrganizationChartProps, typeof validOrgProps>;
type _DirFromDir = ExpectAssignable<ICompanyDirectoryProps, typeof validDirProps>;
type _OrgFromFull = ExpectAssignable<IOrganizationChartProps, typeof validOrgWithFull>;
type _DirFromFull = ExpectAssignable<ICompanyDirectoryProps, typeof validDirWithFull>;

export type {
  _OrgFromOrg,
  _DirFromDir,
  _OrgFromFull,
  _DirFromFull,
  IFullProvider,
};
export {
  validOrgProps,
  validDirProps,
  validOrgWithFull,
  validDirWithFull,
  validAutoOrgProps,
  validAutoDirProps,
  validStaticProps,
  validContextProps,
  invalidOrgProps,
  invalidDirProps,
  invalidOrgProps2,
  invalidDirProps2,
  invalidOrgLiteral,
  invalidExtraProp,
  invalidMixedOrg,
  invalidMixedOrg2,
  invalidMixedDir,
  invalidAutoWithProvider,
  invalidOrgFromVar,
  invalidDirFromVar,
};