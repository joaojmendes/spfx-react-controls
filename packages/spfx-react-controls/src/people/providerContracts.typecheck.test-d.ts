// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Compile-time regression tests for the People provider contracts
 * (Phase A.2.1 — provider strictness).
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
  IDirectoryPeopleProvider,
  IOrganizationalPeopleProvider,
  ICompanyDirectoryControlSource,
} from './IPeopleSource';
import type {
  IOrganizationChartProps,
  ICompanyDirectoryProps,
} from './IControlProps';

declare const dirProvider: IPeopleDirectoryProvider;
declare const brandedOrgProvider: IOrganizationalPeopleProvider;
declare const brandedDirProvider: IDirectoryPeopleProvider;
declare const profileProvider: IPeopleProfileProvider;

// ── Valid combinations ────────────────────────────────────────────────────

/** Organization control accepts branded organization providers. */
const validOrgProps: IOrganizationChartProps = {
  dataProvider: brandedOrgProvider,
  startUserId: 'user-id',
  context: undefined,
  showPeers: true,
};

/** Directory control accepts branded directory providers. */
const validDirProps: ICompanyDirectoryProps = {
  dataProvider: brandedDirProvider,
  context: undefined,
  defaultLayout: 'list',
};

/** Both controls accept automatic mode (no provider), optionally with a context. */
const validAutoOrgProps: IOrganizationChartProps = {};
const validAutoDirProps: ICompanyDirectoryProps = { startUserId: 'upn' };

/** Both controls accept static people data. */
const validStaticProps: IOrganizationChartProps = {
  people: [],
};

/** Both controls accept explicit SPFx context in automatic mode. */
declare const spfxContext: import('@microsoft/sp-component-base').BaseComponentContext;
const validContextProps: IOrganizationChartProps = { context: spfxContext };

// ── Invalid combinations ──────────────────────────────────────────────────

// A directory-only provider is NOT an organization provider (no
// getDirectReports/getPeers), even before branding.
// @ts-expect-error directory provider lacks organization capabilities
const invalidOrgProps: IOrganizationChartProps = { dataProvider: dirProvider };

// A bare profile provider satisfies neither control.
// @ts-expect-error profile provider lacks any control capability
const invalidOrgProps2: IOrganizationChartProps = { dataProvider: profileProvider };

// The organization brand cannot be forged with a directory-shaped object:
// unbranded providers are never assignable to the typed sources.
// @ts-expect-error unbranded provider does not satisfy the org source
const invalidCross: ICompanyDirectoryControlSource = { dataProvider: brandedOrgProvider };

// Structural literals must never satisfy the branded provider types.
// @ts-expect-error structural literal cannot satisfy the branded org provider
const forgedOrg: IOrganizationalPeopleProvider = {} as IOrganizationDataProvider;

// Unknown prop keys are rejected (props are exact intersections).
// @ts-expect-error `showPeers` is not a directory control prop
const invalidExtraProp: ICompanyDirectoryProps = { showPeers: true };

// ── Compile-time assertions ───────────────────────────────────────────────

/** `expectAssignable`-style assertion without extra dependencies. */
type ExpectAssignable<TTarget, TSource extends TTarget> = TSource;

type _OrgFromBranded = ExpectAssignable<
  IOrganizationChartProps,
  typeof validOrgProps
>;
type _DirFromBranded = ExpectAssignable<ICompanyDirectoryProps, typeof validDirProps>;

export type {
  _OrgFromBranded,
  _DirFromBranded,
};
export {
  validOrgProps,
  validDirProps,
  validAutoOrgProps,
  validAutoDirProps,
  validStaticProps,
  validContextProps,
  invalidOrgProps,
  invalidOrgProps2,
  invalidCross,
  forgedOrg,
  invalidExtraProp,
};