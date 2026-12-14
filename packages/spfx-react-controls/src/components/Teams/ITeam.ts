/**
 * Represents a single Microsoft Teams team membership.
 * This is a pure data model — no SDK or app-specific dependencies.
 */
export interface ITeam {
  /** Unique team identifier (Azure AD object ID) */
  id: string;
  /** Team display name */
  displayName: string;
  /** Optional team description */
  description?: string;
  /** Team visibility — 'Private' | 'Public' */
  visibility?: string;
  /** Whether the team has been archived */
  isArchived?: boolean;
  /** Direct Teams deep-link URL (optional, used by the consumer for navigation) */
  webUrl?: string;
}
