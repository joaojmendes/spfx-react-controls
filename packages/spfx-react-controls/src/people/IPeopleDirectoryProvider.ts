// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeoplePage, IPeopleQuery } from './IPeoplePage';
import type { IPeopleProfileProvider } from './IPeopleProfileProvider';
import type { IPerson } from './IPerson';

/**
 * Directory-style read operations consumed by the `CompanyDirectory`
 * control: search and paginated browsing over the whole people source.
 * Extends `IPeopleProfileProvider` so person-card details can reuse the
 * same source.
 */
export interface IPeopleDirectoryProvider extends IPeopleProfileProvider {
  /**
   * Query the directory with an optional filter/search term and sort.
   * Implementations must page server-side when possible: the first page is
   * requested with `pageToken` undefined, subsequent pages feed the token
   * back unchanged.
   */
  getPeople(query?: IPeopleQuery): Promise<IPeoplePage<IPerson>>;

  /**
   * Lightweight free-text search (e.g. picker suggestions). Resolves with
   * at most `top` people; empty array when nothing matched.
   */
  searchPeople(term: string, top?: number): Promise<IPerson[]>;

  /**
   * Optional phone-digit search across business, mobile and fax numbers.
   * Providers that cannot scan phone numbers safely may omit this; the
   * directory control hides the phone-search affordance when absent.
   */
  searchByPhone?(term: string): Promise<IPerson[]>;
}