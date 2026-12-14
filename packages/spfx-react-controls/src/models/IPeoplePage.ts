// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * A single page of results returned by every paginated people operation.
 *
 * `nextPageToken` is an opaque continuation token. The Graph-backed hooks
 * use the `@odata.nextLink` URL verbatim; custom loading callbacks may use
 * any scheme (array offset, cursor) as long as the token is only ever fed
 * back into the same source.
 */
export interface IPeoplePage<T> {
  /** People on this page (never `null`; empty array when nothing matched). */
  items: T[];
  /** Whether more pages are available. */
  hasMore: boolean;
  /** Opaque continuation token; absent when `hasMore` is `false`. */
  nextPageToken?: string;
  /** Total match count, when it can be cheaply computed. */
  totalCount?: number;
}
