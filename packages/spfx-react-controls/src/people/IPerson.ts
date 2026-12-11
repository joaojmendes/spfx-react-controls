// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Normalized person record shared by the `OrganizationChart` and
 * `CompanyDirectory` controls.
 *
 * The shape is intentionally data-provider agnostic: a Microsoft Graph
 * backed provider, an externally supplied array, or any custom source all
 * map their results onto this contract before handing them to the controls.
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
}

/**
 * Field projections used by directory-style queries.
 *
 * `base` keeps per-page payloads small; `extended` adds the fields required
 * to render a full person card.
 */
export type PersonProjection = 'base' | 'extended';

/** Fields requested for base projections; keeps per-page payloads small. */
export const PERSON_BASE_FIELDS: readonly string[] = [
  'id',
  'displayName',
  'userPrincipalName',
  'jobTitle',
  'department',
  'mail',
  'officeLocation',
] as const;

/** Fields added on top of the base projection for full person cards. */
export const PERSON_EXTENDED_FIELDS: readonly string[] = [
  ...PERSON_BASE_FIELDS,
  'businessPhones',
  'mobilePhone',
  'companyName',
  'employeeId',
  'aboutMe',
  'skills',
  'userType',
] as const;

/** The single projection used across all people operations. */
export const PERSON_PROJECTION_EXTENDED: PersonProjection = 'extended';

/** Resolves a projection to its requested Graph field list. */
export function getPersonFields(projection: PersonProjection): readonly string[] {
  return projection === 'extended' ? PERSON_EXTENDED_FIELDS : PERSON_BASE_FIELDS;
}

/** User properties that support server-side `orderby` in Microsoft Graph. */
export const SORTABLE_PERSON_PROPERTIES: readonly string[] = [
  'businessPhones',
  'companyName',
  'department',
  'displayName',
  'employeeId',
  'givenName',
  'id',
  'jobTitle',
  'mail',
  'officeLocation',
  'surname',
  'userPrincipalName',
  'userType',
] as const;