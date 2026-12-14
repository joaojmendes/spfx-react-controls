export interface ITeamMember {
  /** Unique identifier (Graph object ID) */
  id: string;
  /** Full display name */
  displayName?: string;
  /** Job title */
  jobTitle?: string;
  /** Primary SMTP email address */
  mail?: string;
  /** User principal name (usually email-format) */
  userPrincipalName?: string;
  /** Department name */
  department?: string;
  /** Office / work location */
  officeLocation?: string;
  /** Mobile phone number */
  mobilePhone?: string;
  /** Business phone numbers */
  businessPhones?: string[];
  /** URL to the user's profile photo */
  imageUrl?: string;
}
