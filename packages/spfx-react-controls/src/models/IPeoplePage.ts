// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * A single page of results returned by every paginated people operation.
 *
 * `nextPageToken` is an opaque continuation token. Graph-backed providers
 * use the `@odata.nextLink` URL verbatim; controlled providers may use any
 * scheme (array offset, cursor) as long as the token is only ever fed back
 * into the same provider.
 */
export interface IPeoplePage<T> {
  /** People on this page (never `null`; empty array when nothing matched). */
  items: T[];
  /** Whether the provider expects more pages. */
  hasMore: boolean;
  /** Opaque continuation token; absent when `hasMore` is `false`. */
  nextPageToken?: string;
  /** Total match count, when the provider can cheaply compute it. */
  totalCount?: number;
}
