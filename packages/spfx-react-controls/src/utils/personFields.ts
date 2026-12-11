// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPersonProjection } from '../models/IPersonProjection';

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
export const PERSON_PROJECTION_EXTENDED: IPersonProjection = 'extended';

/**
 * Resolves a projection to the fields to request.
 *
 * - `'base'` — collection-safe listing fields.
 * - `'extended'` — collection-safe fields plus single-user detail fields;
 *   only valid for individual user reads. Collection queries must pass the
 *   result through {@link toCollectionSafeFields} before `$select`.
 */
export function getPersonFields(projection: IPersonProjection): readonly string[] {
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
 * validator: arbitrary field names supplied by a custom data provider (or a
 * typo matching no detail field) pass through unchanged.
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
