// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson, PersonProjection } from '../../people/IPerson';
import { PERSON_EXTENDED_FIELDS, toCollectionSafeFields } from '../../people/IPerson';

/**
 * Structural subset of the Graph `user` resource (all fields optional —
 * projections and `$expand` fragments never guarantee more).
 */
export interface IGraphUserPayload {
  id?: string;
  displayName?: string;
  mail?: string;
  userPrincipalName?: string;
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  businessPhones?: string[];
  mobilePhone?: string;
  companyName?: string;
  employeeId?: string;
  managerId?: string;
  aboutMe?: string;
  skills?: string[];
  userType?: string;
  photoUrl?: string;
  manager?: IGraphUserPayload & { manager?: unknown };
}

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
export function buildSelectClause(projection: PersonProjection, isCollection: boolean): string {
  if (projection === 'extended' && !isCollection) {
    return [...PERSON_EXTENDED_FIELDS].join(',');
  }
  return toCollectionSafeFields(PERSON_EXTENDED_FIELDS).join(',');
}

/**
 * Maps a Graph `user` payload onto the provider-agnostic {@link IPerson}.
 *
 * Rules:
 * - `id` is required by the contract; payloads without one resolve to
 *   `undefined` (callers treat that as a miss).
 * - Absent optional fields stay absent (`undefined`) so consumers can
 *   distinguish "not set" from empty string.
 * - `managerId` is preserved when the projection includes it so the
 *   organization chart can link nodes without extra round-trips.
 */
export function mapGraphUserToPerson(user: IGraphUserPayload | undefined): IPerson | undefined {
  if (!user?.id) {
    return undefined;
  }
  const mapped: IPerson = {
    id: user.id,
    displayName: String(user.displayName ?? '').trim(),
    userPrincipalName: String(user.userPrincipalName ?? '').trim(),
    ...pickDefined(user, OPTIONAL_PERSON_KEYS),
  };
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
    (payload as { '@odata.type'?: unknown })['@odata.type'] ===
      GRAPH_ORG_CONTACT_ODATA_TYPE
  );
}

/**
 * Maps a polymorphic directory collection entry (`directReports` items are
 * `directoryObject` and may be users, groups, contacts, service principals…)
 * into a person.
 *
 * - Entries tagged with an `@odata.type` other than
 *   {@link GRAPH_USER_ODATA_TYPE} (groups, contacts, SPNs) are skipped.
 * - Entries missing `id` (or otherwise incomplete) are skipped.
 * - Entries **without** an `@odata.type` (typed Graph user payloads and
 *   pre-existing test fixtures) are accepted, preserving backwards
 *   compatibility.
 */
export function mapGraphDirectoryObjectToPerson(entry: unknown): IPerson | undefined {
  if (typeof entry !== 'object' || entry === null) {
    return undefined;
  }
  const candidate = entry as IGraphUserPayload & { '@odata.type'?: unknown };
  const odataType = candidate['@odata.type'];
  if (odataType !== undefined && odataType !== GRAPH_USER_ODATA_TYPE) {
    return undefined; // group/contact/servicePrincipal — not a person
  }
  if (!hasDisplayIdentity(candidate)) {
    // Directory entries with neither a name nor an addressable UPN/mail
    // cannot be rendered as people; skip them safely. ID-only users
    // (valid partial profiles from minimal $select projections) pass.
    return undefined;
  }
  return mapGraphUserToPerson(candidate);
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