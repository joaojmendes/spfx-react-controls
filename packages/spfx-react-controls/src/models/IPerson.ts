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
  /**
   * Directory kind of the record. Absent or `'user'` for regular users;
   * `'orgContact'` marks non-user directory entries (Graph `orgContact`)
   * that can appear in hierarchies but cannot be profiled as users or
   * navigated through user-rooted endpoints.
   */
  personKind?: 'user' | 'orgContact';
}

/**
 * Field projections used by directory-style queries.
 *
 * `base` keeps per-page payloads small; `extended` adds the fields required
 * to render a full person card.
 */
export type PersonProjection = 'base' | 'extended';

/**
 * Fields safe for **collection** endpoints (`$filter`: people listings,
 * manager chains, direct reports, search).
 *
 * Microsoft Graph rejects `aboutMe` and `skills` in `$select` on collection
 * queries (HTTP 400) — they are only valid on single-user resource reads —
 * so they live exclusively in `PERSON_DETAIL_FIELDS`.
 */
export const PERSON_COLLECTION_FIELDS: readonly string[] = [
  'id',
  'displayName',
  'userPrincipalName',
  'jobTitle',
  'department',
  'mail',
  'officeLocation',
  'businessPhones',
  'mobilePhone',
  'companyName',
  'employeeId',
  'userType',
] as const;

/**
 * Single-user detail fields, only valid on individual user reads
 * (`GET /users/{id}`). Never send these in `$select` on collections.
 */
export const PERSON_DETAIL_FIELDS: readonly string[] = ['aboutMe', 'skills'] as const;

/** Collection-safe fields plus single-user detail fields. */
export const PERSON_EXTENDED_FIELDS: readonly string[] = [
  ...PERSON_COLLECTION_FIELDS,
  ...PERSON_DETAIL_FIELDS,
] as const;

/** @deprecated Renamed to {@link PERSON_COLLECTION_FIELDS}; kept for continuity. */
export const PERSON_BASE_FIELDS: readonly string[] = PERSON_COLLECTION_FIELDS;

/** The single projection used across all people operations. */
export const PERSON_PROJECTION_EXTENDED: PersonProjection = 'extended';

/**
 * Resolves a projection to the fields to request.
 *
 * - `'base'` — collection-safe listing fields.
 * - `'extended'` — collection-safe fields plus single-user detail fields;
 *   only valid for individual user reads. Collection queries must pass the
 *   result through {@link toCollectionSafeFields} before `$select`.
 */
export function getPersonFields(projection: PersonProjection): readonly string[] {
  return projection === 'extended' ? PERSON_EXTENDED_FIELDS : PERSON_COLLECTION_FIELDS;
}

const DETAIL_FIELD_SET: ReadonlySet<string> = new Set(PERSON_DETAIL_FIELDS);

/**
 * Strips single-user-only detail fields ({@link PERSON_DETAIL_FIELDS}) from a
 * field list so the result can be used in `$select` for Graph **collection**
 * queries (people listings, manager chains, direct reports, search).
 *
 * Scope note: this only protects against **known internal Graph field
 * projections** defined in this module — i.e. the constants and
 * `getPersonFields()` results it knows about. It is a blocklist, not a
 * validator: arbitrary field names supplied by a custom provider (or a typo
 * matching no detail field) pass through unchanged. Custom providers issuing
 * their own `$select` remain responsible for collection-safe field lists.
 */
export function toCollectionSafeFields(fields: readonly string[]): string[] {
  return fields.filter((field) => !DETAIL_FIELD_SET.has(field));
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