// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from './IPerson';

/**
 * Read operations for single-person data.
 *
 * This is the smallest composable capability a people source can offer.
 * Both the organization chart and the company directory depend on it, and
 * every richer interface below extends it.
 *
 * Contract rules for all providers:
 * - Expected misses resolve, never throw: an unknown user, missing photo or
 *   missing manager resolves with `undefined` (or an empty page).
 * - Unexpected failures (permissions, throttling, network) throw or reject
 *   with `PeopleServiceError`.
 * - Implementations must not mutate returned objects; controls rely on
 *   referential stability for memoization.
 */
export interface IPeopleProfileProvider {
  /**
   * Resolve one person's full profile.
   * @param userId - Stable person identifier (Graph object ID or UPN).
   *   When omitted, providers in automatic mode resolve the current user.
   */
  getPerson(userId?: string): Promise<IPerson | undefined>;

  /**
   * Resolve the direct manager of a person.
   * @param userId - Stable person identifier; defaults to the current user.
   */
  getManager(userId?: string): Promise<IPerson | undefined>;

  /**
   * Resolve the full manager chain above a person, ordered top-down
   * (most senior first). Resolves with an empty array for top-of-house
   * users.
   */
  getManagerChain(userId?: string): Promise<IPerson[]>;

  /**
   * Resolve a renderable photo URL for a person, or `undefined` when the
   * person has no photo or the source cannot provide one.
   */
  getPhotoUrl?(userId?: string): Promise<string | undefined>;
}