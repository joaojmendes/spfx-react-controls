// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Barrel re-export of the `OrganizationChart` / `CompanyDirectory` control
 * props. Every interface/type lives in its own model file (library rule);
 * this module only composes the public surface.
 */
export type { TPersonCardActionName } from './TPersonCardActionName';
export type { IPersonCardActions } from './IPersonCardActions';
export type { IPeopleControlHandle } from './IPeopleControlHandle';
export type { IPeopleControlCommonProps } from './IPeopleControlCommonProps';
export type { IOrganizationChartStrings } from './IOrganizationChartStrings';
export type { ICompanyDirectoryStrings } from './ICompanyDirectoryStrings';
export type { IOrganizationChartProps } from './IOrganizationChartProps';
export type { ICompanyDirectoryProps } from './ICompanyDirectoryProps';
