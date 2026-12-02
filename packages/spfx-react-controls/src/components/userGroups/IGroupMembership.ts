/**
 * Group type enumeration
 */
export enum GroupType {
  Unified = 'Unified',
  Security = 'Security',
  DynamicMembership = 'DynamicMembership',
  Distribution = 'Distribution',
}

/**
 * Microsoft 365 / Azure AD Group Membership information.
 * This is a pure data model — no SDK or app-specific dependencies.
 */
export interface IGroupMembership {
  /** Unique group identifier */
  id: string;
  /** Group display name */
  displayName: string;
  /** Type of group (e.g., "Security", "Unified", "DynamicMembership") */
  groupType?: string;
  /** Group email address */
  mail?: string;
  /** Group description */
  description?: string;
  /** SharePoint site URL (for Unified / Microsoft 365 groups) */
  siteUrl?: string;
}
