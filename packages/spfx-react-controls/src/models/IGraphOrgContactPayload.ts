// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Structural subset of the Graph `orgContact` resource — the non-user
 * polymorphic sibling of `user` inside `directoryObject` collections
 * (`directReports` items, manager expansions). An orgContact can appear
 * in reporting hierarchies but is **not** addressable through
 * user-rooted endpoints (`/users/{id}`, `/users/{id}/directReports`).
 *
 * The `@odata.type` discriminator is narrowed to the single supported
 * value so a payload typed as this interface can never be tagged as
 * anything else.
 */
export interface IGraphOrgContactPayload {
  /** Polymorphic discriminator; always `'#microsoft.graph.orgContact'`. */
  '@odata.type'?: '#microsoft.graph.orgContact';
  id?: string;
  displayName?: string;
  mail?: string;
}