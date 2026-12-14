// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.
import type { IPerson } from './IPerson';

import type { IPeoplePage } from './IPeoplePage';
import type { IPeopleQuery } from './IPeopleQuery';

/**
 * CompanyDirectory custom-mode loading callbacks. Optional `searchPeople`
 * powers the picker/card affordances when available.
 */
export interface ICompanyDirectoryDataCallbacks {
  /** One page of the directory for the given free-text/sort query. */
  loadPeople(query?: IPeopleQuery): Promise<IPeoplePage<IPerson>>;
  /**
   * Optional lightweight free-text search. When omitted, the control
   * degrades gracefully (no inline free-text suggestions).
   */
  searchPeople?(term: string, top?: number): Promise<IPerson[]>;
}
