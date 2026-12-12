// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from '../models/IPerson';
import type { TPersonProjection } from '../models/TPersonProjection';
import type { IGraphUserPayload } from '../models/IGraphUserPayload';
import type { IGraphOrgContactPayload } from '../models/IGraphOrgContactPayload';
import {
  PERSON_EXTENDED_FIELDS,
  toCollectionSafeFields,
} from './personFields';

/**
 * Builds the `$select` clause for a projection.
 *
 * Microsoft Graph rejects `aboutMe`/`skills` in `$select` on **collection**
 * queries (HTTP 400), so `isCollection` always projects the collection-safe
 * field list — even when the caller asks for `extended`. The guard is
 * structural: this helper cannot emit detail fields on a collection
 * projection regardless of how it is called.
 *
 * @param projection - Requested field projection.
 * @param isCollection - True for collection endpoints (`/users`,
 *   directReports, manager chain `$expand`); false only for single-user
 *   resource reads (`GET /users/{id}`, `/me`).
 */
export function buildSelectClause(projection: TPersonProjection, isCollection: boolean): string {
  if (projection === 'extended' && !isCollection) {
    return [...PERSON_EXTENDED_FIELDS].join(',');
  }
  return toCollectionSafeFields(PERSON_EXTENDED_FIELDS).join(',');
}

/**
 * Maps a Graph `user` payload onto the shared {@link IPerson} contract.
 *
 * Rules (validated at runtime — Graph payloads are untrusted JSON):
 * - `id` is required by the contract and must be a non-blank string;
 *   payloads without a usable id resolve to `undefined` (callers treat
 *   that as a miss).
 * - Identity fields are coerced with `String(...)` only for display;
 *   non-string optional properties stay absent.
 * - Absent optional fields stay absent (`undefined`) so consumers can
 *   distinguish "not set" from empty string.
 * - `managerId` is preserved when the projection includes it so the
 *   organization chart can link nodes without extra round-trips.
 */
export function mapGraphUserToPerson(
  user: IGraphUserPayload | undefined,
  options?: IPersonMappingOptions,
): IPerson | undefined {
  if (typeof user !== 'object' || user === null) {
    return undefined;
  }
  const id = typeof user.id === 'string' ? user.id.trim() : '';
  if (id === '') {
    return undefined;
  }
  const userPrincipalName = String(user.userPrincipalName ?? '').trim();
  const mapped: IPerson = {
    id,
    displayName: String(user.displayName ?? '').trim(),
    userPrincipalName,
    ...pickDefined(user, OPTIONAL_PERSON_KEYS),
  };
  // Fallback parity: the source widgets report the UPN as the mail address
  // when the directory has no separate `mail` (shared-mailbox-heavy tenants).
  if (mapped.mail === undefined && userPrincipalName !== '') {
    mapped.mail = userPrincipalName;
  }
  // Source-widget parity: people carry the SharePoint profile picture URL
  // (opt-in via `IPersonMappingOptions.resolvePhotoUrl` from the calling
  // hook; Graph never sends photos in these projections).
  const photoUrl =
    mapped.photoUrl ?? options?.resolvePhotoUrl?.(userPrincipalName);
  if (photoUrl !== undefined) {
    mapped.photoUrl = photoUrl;
  }
  if (isGraphOrgContactPayload(user)) {
    // OrgContact entries cannot be profiled as users: flag them so the
    // organization-chart hooks never route a manager of this kind into a
    // user-only endpoint (and report the distinction to the UI).
    mapped.personKind = 'orgContact';
    // OrgContact payloads never carry these user-addressable fields; the
    // contract requires them, so they stay empty strings explicitly.
    mapped.userPrincipalName = '';
  }
  return mapped;
}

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

/** Graph discriminator for user resources inside directoryObject collections. */
export const GRAPH_USER_ODATA_TYPE = '#microsoft.graph.user';

/**
 * Graph discriminator for `orgContact` resources — an addressable,
 * non-user directory entry that can appear as a manager or direct report
 * (`directReports` is polymorphic) but must **never** be requested from
 * user-rooted endpoints such as `/users/{id}/directReports`.
 */
export const GRAPH_ORG_CONTACT_ODATA_TYPE = '#microsoft.graph.orgContact';

/**
 * True for Graph payload objects explicitly tagged as `orgContact`.
 * Used by the organization-chart data hook to short-circuit peer/direct-report
 * resolution for orgContact managers instead of issuing a knowingly-wrong
 * user request.
 */
export function isGraphOrgContactPayload(payload: unknown): boolean {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    (payload as Pick<IGraphOrgContactPayload, '@odata.type'>)['@odata.type'] ===
      GRAPH_ORG_CONTACT_ODATA_TYPE
  );
}

/**
 * Type guard for anything that may be shaped like a Graph user/orgContact
 * directory entry. Only the runtime shape (non-null object) is checked
 * here; the `@odata.type` discriminator and required display identity are
 * validated by {@link mapGraphDirectoryObjectToPerson} before mapping, so
 * no unchecked structural cast escapes this guard.
 */
export function isGraphDirectoryEntry(entry: unknown): entry is IGraphUserPayload {
  return typeof entry === 'object' && entry !== null;
}

/**
 * Maps a polymorphic directory collection entry (`directReports` items are
 * `directoryObject` and may be users, groups, contacts, service principals…)
 * into a person.
 *
 * - Entries tagged {@link GRAPH_USER_ODATA_TYPE} **and** entries tagged
 *   {@link GRAPH_ORG_CONTACT_ODATA_TYPE} are accepted: orgContacts are
 *   valid people in the reporting hierarchy and are mapped with
 *   `personKind: 'orgContact'` (blank `userPrincipalName`) so the
 *   organization-chart hooks can render them without ever routing them
 *   into a user-only endpoint.
 * - Entries tagged with any other `@odata.type` (groups, mail contacts,
 *   SPNs, applications) are skipped — they are not reportable people.
 * - Entries without a non-blank string `id` (or otherwise incomplete) are
 *   skipped: a person without a directory id cannot be navigated, so it
 *   never reaches the mapping.
 * - Entries **without** an `@odata.type` (typed Graph user payloads and
 *   pre-existing test fixtures) are accepted, preserving backwards
 *   compatibility.
 */
export function mapGraphDirectoryObjectToPerson(
  entry: unknown,
  options?: IPersonMappingOptions,
): IPerson | undefined {
  if (!isGraphDirectoryEntry(entry)) {
    return undefined;
  }
  const candidate = entry;
  const odataType = candidate['@odata.type'];
  if (
    odataType !== undefined &&
    odataType !== GRAPH_USER_ODATA_TYPE &&
    odataType !== GRAPH_ORG_CONTACT_ODATA_TYPE
  ) {
    return undefined; // group/contact/servicePrincipal/application — not a person
  }
  if (!hasDisplayIdentity(candidate)) {
    // Directory entries with neither a name nor an addressable UPN/mail
    // cannot be rendered as people; skip them safely. ID-only users
    // (valid partial profiles from minimal $select projections) pass.
    return undefined;
  }
  // The IPerson contract requires a usable directory id; without one the
  // entry cannot be navigated or cached, so it is skipped here rather
  // than mapped and filtered downstream.
  if (typeof candidate.id !== 'string' || candidate.id.trim() === '') {
    return undefined;
  }
  return mapGraphUserToPerson(candidate, options);
}

/**
 * Sufficient display identity: any non-blank `displayName`, or
 * `userPrincipalName`, or `mail`. ID alone is not display identity.
 */
function hasDisplayIdentity(candidate: IGraphUserPayload): boolean {
  return [candidate.displayName, candidate.userPrincipalName, candidate.mail].some(
    (value) => typeof value === 'string' && value.trim() !== '',
  );
}

const OPTIONAL_PERSON_KEYS: readonly (keyof IPerson)[] = [
  'mail',
  'jobTitle',
  'department',
  'officeLocation',
  'businessPhones',
  'mobilePhone',
  'companyName',
  'employeeId',
  'managerId',
  'aboutMe',
  'skills',
  'photoUrl',
  'userType',
];

/**
 * Copies known optional keys, normalizing the values Graph actually sends:
 * `undefined` (not projected) and `null` (Graph's placeholder for "empty"
 * optional fields, e.g. `businessPhones: null`) both stay **absent** so
 * consumers can distinguish "not set" from an empty value.
 */
function pickDefined(
  source: IGraphUserPayload,
  keys: readonly (keyof IPerson)[],
): Partial<IPerson> {
  const result: Partial<IPerson> = {};
  for (const key of keys) {
    const value = (source as Record<string, unknown>)[key];
    if (value !== undefined && value !== null) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}