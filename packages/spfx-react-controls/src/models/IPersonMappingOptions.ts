// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Opt-in enrichment applied on top of the raw Graph payload mapping so the
 * organization-chart people match the source widget's records:
 *
 * - `resolvePhotoUrl` builds the SharePoint profile-picture URL for a
 *   user principal name (undefined when no photo can be resolved).
 */
export interface IPersonMappingOptions {
  /** Resolves the person's photo URL from their user principal name. */
  resolvePhotoUrl?: (userPrincipalName: string) => string | undefined;
}