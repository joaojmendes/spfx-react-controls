// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeopleServiceError } from './IPeopleServiceError';

/**
 * Common error surface shared by both controls' props. The data-mode part
 * of the props is control-specific (organization vs. directory); see
 * `IOrganizationChartProps` and `ICompanyDirectoryProps`.
 */
export interface IPeopleControlCommonProps {
  /** Called whenever the data layer surfaces a failure the control cannot recover from. */
  onError?: (error: IPeopleServiceError) => void;
}
