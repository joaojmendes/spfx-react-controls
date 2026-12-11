// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeoplePageRequest } from './IPeoplePageRequest';
import type { IPeopleSort } from './IPeopleSort';

/** Full query contract of directory-style `getPeople` operations. */
export interface IPeopleQuery extends IPeoplePageRequest {
  /** Search term, or a provider-specific filter/OData expression. */
  filter?: string;
  /** Optional server-side sort request. */
  sort?: IPeopleSort;
}
