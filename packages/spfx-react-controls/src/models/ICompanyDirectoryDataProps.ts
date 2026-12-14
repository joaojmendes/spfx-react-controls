// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { ICompanyDirectoryDataCallbacks } from './ICompanyDirectoryDataCallbacks';
import type { IPeopleDataModeProps } from './IPeopleDataModeProps';
import type { IPeopleSort } from './IPeopleSort';

/** Data-mode props for the company directory. */
export interface ICompanyDirectoryDataProps
  extends IPeopleDataModeProps<ICompanyDirectoryDataCallbacks> {
  /**
   * Initial free-text filter applied before the user types. **Always**
   * treated as untrusted free text: automatic mode compiles it into an
   * escaped, allow-listed Graph `$filter` (there is no OData passthrough),
   * and static/custom modes match it against the same free-text fields.
   */
  initialFilter?: string;
  /** Initial server-side sort request (validated against the data mode's allow-list). */
  initialSort?: IPeopleSort;
}
