// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { TGraphCloudName } from './TGraphCloudName';
import type { TGraphCollectionScope } from './TGraphCollectionScope';

/** Validation options for `@odata.nextLink` continuation tokens. */
export interface IGraphContinuationValidation {
  /**
   * The subject the continuation belongs to, used to reject cross-user
   * token reuse. Either `'me'` or `users/{id}` (both percent-decoded).
   */
  expectedUserKey?: string;
  /** Restrict validation to the hosts of this cloud. */
  cloud?: TGraphCloudName;
  /** Extra/override trusted hosts (e.g. sovereign clouds or tests). */
  hosts?: readonly string[];
  /**
   * Which Graph collection the continuation may target. Defaults to
   * `'directReports'` (the historical scope); directory listing passes
   * `'users'`. Scoping prevents a token issued for one operation from
   * being replayed into another.
   */
  collection?: TGraphCollectionScope;
}
