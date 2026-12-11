// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IOrganizationChartDataCallbacks } from './IOrganizationChartDataCallbacks';
import type { IPeopleDataModeProps } from './IPeopleDataModeProps';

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
