// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Normalized person record shared by the `OrganizationChart` and
 * `CompanyDirectory` controls.
 *
 * The shape is intentionally source-agnostic: the Graph-backed hooks,
 * statically supplied arrays and custom loading callbacks all map their
 * results onto this contract before handing them to the controls.
 */
export interface IPerson {
  /** Stable unique identifier (e.g. Graph user object ID). */
  id: string;
  /** Full display name. */
  displayName: string;
  /** Primary SMTP address. */
  mail?: string;
  /** User principal name; used as the deep-link identifier for contacts. */
  userPrincipalName: string;
  /** Job title / position. */
  jobTitle?: string;
  /** Department name. */
  department?: string;
  /** Office / building location. */
  officeLocation?: string;
  /** Business phone numbers. */
  businessPhones?: string[];
  /** Mobile phone number. */
  mobilePhone?: string;
  /** Company name (multi-tenant / B2B scenarios). */
  companyName?: string;
  /** Employee identifier (HR systems). */
  employeeId?: string;
  /** Object ID of the direct manager (Graph `managerId` semantics). */
  managerId?: string;
  /** Free-form biography. */
  aboutMe?: string;
  /** Skill tags. */
  skills?: string[];
  /** Resolved photo URL, if known. */
  photoUrl?: string;
  /** Directory user type (e.g. `Member`, `Guest`). */
  userType?: string;
  /**
   * Total number of direct reports of this person. Populated for manager
   * chain members in the organization-chart automatic mode (source-widget
   * behavior); absent elsewhere.
   */
  totalDirectReports?: number;
  /**
   * Directory kind of the record. Absent or `'user'` for regular users;
   * `'orgContact'` marks non-user directory entries (Graph `orgContact`)
   * that can appear in hierarchies but cannot be profiled as users or
   * navigated through user-rooted endpoints.
   */
  personKind?: 'user' | 'orgContact';
}
