// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Parameters accepted by paginated people operations. */
export interface IPeoplePageRequest {
  /** Token from a previous `IPeoplePage.nextPageToken`; undefined for the first page. */
  pageToken?: string;
  /** Desired page size. The data hooks clamp to their own maximum. */
  pageSize?: number;
}
