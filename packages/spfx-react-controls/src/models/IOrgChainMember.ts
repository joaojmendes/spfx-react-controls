// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** A member of the manager chain above the focal person. */
export interface IOrgChainMember {
  /** Stable unique identifier. */
  id: string;
  /** Full display name. */
  displayName: string;
  /** Job title / position. */
  jobTitle?: string;
  /** Department name. */
  department?: string;
  /** Primary SMTP address. */
  mail?: string;
  /** User principal name. */
  userPrincipalName: string;
  /** Resolved photo URL, if known. */
  photoUrl?: string;
  /** Total number of direct reports of this manager. */
  totalDirectReports?: number;
}
