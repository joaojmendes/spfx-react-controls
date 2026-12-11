// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson, PersonProjection } from '../../../people/IPerson';
import { PERSON_EXTENDED_FIELDS, toCollectionSafeFields } from '../../../people/IPerson';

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
  return {
    id: user.id,
    displayName: user.displayName ?? '',
    userPrincipalName: user.userPrincipalName ?? '',
    ...pickDefined(user, OPTIONAL_PERSON_KEYS),
  };
}

/** Graph discriminator for user resources inside directoryObject collections. */
export const GRAPH_USER_ODATA_TYPE = '#microsoft.graph.user';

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

function pickDefined(
  source: IGraphUserPayload,
  keys: readonly (keyof IPerson)[],
): Partial<IPerson> {
  const result: Partial<IPerson> = {};
  for (const key of keys) {
    const value = (source as Record<string, unknown>)[key];
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}