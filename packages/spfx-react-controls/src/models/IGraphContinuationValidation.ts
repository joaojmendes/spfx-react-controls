// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IGraphCloudName } from './IGraphCloudName';
import type { IGraphCollectionScope } from './IGraphCollectionScope';

/** Validation options for `@odata.nextLink` continuation tokens. */
export interface IGraphContinuationValidation {
  /**
   * The subject the continuation belongs to, used to reject cross-user
   * token reuse. Either `'me'` or `users/{id}` (both percent-decoded).
   */
  expectedUserKey?: string;
  /** Restrict validation to the hosts of this cloud. */
  cloud?: IGraphCloudName;
  /** Extra/override trusted hosts (e.g. sovereign clouds or tests). */
  hosts?: readonly string[];
  /**
   * Which Graph collection the continuation may target. Defaults to
   * `'directReports'` (the historical scope); directory listing passes
   * `'users'`. Scoping prevents a token issued for one operation from
   * being replayed into another.
   */
  collection?: IGraphCollectionScope;
}
