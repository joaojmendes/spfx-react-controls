// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeoplePage } from '../models/IPeoplePage';
import type { IPeoplePageRequest } from '../models/IPeoplePageRequest';
import type { IPeopleQuery } from '../models/IPeopleQuery';
import type { IPerson } from '../models/IPerson';
import type { IPeopleSort } from '../models/IPeopleSort';
import type { IPeopleServiceError } from '../models/IPeopleServiceError';
import type { TGraphCloudName } from '../models/TGraphCloudName';
import type { IGraphCollectionPayload } from '../models/IGraphCollectionPayload';
import { isGraphDirectoryEntry } from './GraphPersonMapper';
import type { IPersonMappingOptions } from '../models/IPersonMappingOptions';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { createPeopleServiceError } from './peopleErrors';
import { buildGraphPeopleFilter } from './graphUserFilter';
import {
  buildSelectClause,
  mapGraphDirectoryObjectToPerson,
  mapGraphUserToPerson,
} from './GraphPersonMapper';
import type { IGraphUserPayload } from '../models/IGraphUserPayload';
import { toTrustedGraphPath, toUserKey } from './graphNextLink';

/**
 * Pure Microsoft Graph query utilities for the shared People data layer
 * (organization chart and company directory).
 *
 * This module is React-independent and performs **no** requests: it builds
 * validated, security-checked Graph v1.0 request paths and maps validated
 * responses onto the people contracts. The Graph calls themselves
 * (`msGraphClientFactory` / `api` / `get` / `header`) live in the
 * specialized data hooks under `src/hooks/`
 * (`useOrganizationChartData`, `useCompanyDirectoryData`), which obtain a
 * request seam from `useGraphClient`.
 *
 * Security invariants preserved here:
 * - `$orderby` columns are validated against a Graph allow-list.
 * - `$filter` free text is compiled into escaped, allow-listed clauses;
 *   arbitrary OData never reaches Graph.
 * - `$search` terms are expanded into escaped property expressions.
 * - Continuation tokens are validated (origin, version, scope, subject)
 *   before reuse.
 * - Invalid Graph collection responses produce typed `IPeopleServiceError`
 *   values (`bad-request`), never partial mappings.
 */

/** Headers required by Graph `$expand`/`$count` on collection queries. */
export const EVENTUAL_CONSISTENCY_HEADERS = { ConsistencyLevel: 'eventual' } as const;

/**
 * `$search` headers: eventual consistency plus Microsoft's documented
 * workaround for percent-encoded ampersands (`%26`) inside search values —
 * `Prefer: legacySearch=false` makes Graph decode the search expression
 * after URL decoding instead of the buggy legacy path.
 */
export const GRAPH_SEARCH_HEADERS = {
  ConsistencyLevel: 'eventual',
  Prefer: 'legacySearch=false',
} as const;

/** Maximum page size Graph accepts for paged collections. */
export const MAX_GRAPH_PAGE_SIZE = 999;

/**
 * Graph-specific allow-list of `/users` columns accepted by directory
 * `sort`. Deliberately narrower than `SORTABLE_PERSON_PROPERTIES` (the
 * contracts-level list): only these columns are validated as server-side
 * `$orderby` targets; anything else is rejected with a typed `badRequest`
 * instead of being sent to Graph.
 */
export const GRAPH_SORTABLE_USER_PROPERTIES = ['displayName', 'userPrincipalName'] as const;

/** Result count used by directory search when no `top` is supplied. */
export const DEFAULT_GRAPH_SEARCH_TOP = 25;

// ── Path builders ─────────────────────────────────────────────────────────

/** `me` for the current user, otherwise `users/{id}` (id/UPN both valid). */
export function toGraphUserEndpoint(userId?: string): string {
  const trimmed = userId?.trim();
  return trimmed ? `users/${encodeURIComponent(trimmed)}` : 'me';
}

/**
 * Single-user profile path with the single-user (`extended`) field
 * projection — only single-user endpoints may request `aboutMe`/`skills`.
 */
export function buildGraphUserProfilePath(userId?: string): string {
  return `/${toGraphUserEndpoint(userId)}?$select=${buildSelectClause('extended', false)}`;
}

/**
 * The manager of a user as a user resource. Collection-safe projection:
 * the manager is consumed as an org-chart node, so detail fields are
 * reserved for the single-user profile read.
 */
export function buildGraphManagerPath(userId?: string): string {
  return `/${toGraphUserEndpoint(userId)}/manager?$select=${buildSelectClause('extended', true)}`;
}

/**
 * Lighter manager probe (collection-safe projection, no detail fields).
 * The organization-chart hook uses this to distinguish a genuine miss
 * (404 → top of house) from an `orgContact` manager, which is tagged but
 * cannot be navigated as a user.
 */
export function buildGraphManagerProbePath(userId?: string): string {
  return `/${toGraphUserEndpoint(userId)}/manager?$select=id,displayName,userPrincipalName,mail`;
}

/** Subject identity probe used by the peers composition. */
export function buildGraphUserKeyPath(userId?: string): string {
  return `/${toGraphUserEndpoint(userId)}?$select=id`;
}

/**
 * Top-down manager chain path: `expand=manager($levels=max)` over
 * collection-safe fields, matching the source widget's behavior. Requires
 * the eventual-consistency headers.
 */
export function buildGraphManagerChainPath(userId?: string): string {
  return `/${toGraphUserEndpoint(
    userId,
  )}?$select=id&$expand=manager($levels=max;$select=${buildSelectClause('base', true)})`;
}

/**
 * One page (or the first page) of a person's direct reports.
 *
 * - `page.pageToken` is an opaque `IPeoplePage.nextPageToken` from a
 *   previous call: it is validated (host allow-list, `/v1.0` root,
 *   directReports scope, subject match) before reuse; an untrusted token
 *   throws a typed `badRequest` instead of reaching the network.
 */
export function buildGraphDirectReportsPath(
  userId: string | undefined,
  page?: IPeoplePageRequest,
  cloud?: TGraphCloudName,
): string {
  if (page?.pageToken) {
    return toTrustedGraphPath(page.pageToken, {
      expectedUserKey: toUserKey(userId),
      cloud,
    });
  }
  const query = [`$select=${buildSelectClause('base', true)}`, '$count=true'];
  if (page?.pageSize !== undefined) {
    query.push(`$top=${clampGraphPageSize(page.pageSize)}`);
  }
  return `/${toGraphUserEndpoint(userId)}/directReports?${query.join('&')}`;
}

/**
 * One page (or the first page) of the `/users` directory collection.
 *
 * - `filter` is **always** untrusted free text: compiled into an escaped,
 *   allow-listed `$filter` (there is no OData passthrough). Empty or
 *   whitespace-only filters are unfiltered listing.
 * - `sort` is validated against {@link GRAPH_SORTABLE_USER_PROPERTIES};
 *   unsupported columns/directions throw a typed `badRequest`.
 * - Continuation tokens are scoped to the `/users` collection.
 */
export function buildGraphDirectoryPeoplePath(
  query?: IPeopleQuery,
  cloud?: TGraphCloudName,
): string {
  if (query?.pageToken) {
    return toTrustedGraphPath(query.pageToken, { collection: 'users', cloud });
  }
  const qs = [`$select=${buildSelectClause('base', true)}`, '$count=true'];
  const filter = buildGraphPeopleFilter(query?.filter ?? '');
  if (filter) {
    // Single percent-encoding of the whole escaped filter value.
    qs.push(`$filter=${encodeURIComponent(filter)}`);
  }
  if (query?.sort !== undefined) {
    // Graph wire syntax is `displayName asc` etc.; the whole clause is one
    // query-parameter value and is percent-encoded once.
    qs.push(`$orderby=${encodeURIComponent(buildGraphOrderBy(query.sort))}`);
  }
  if (query?.pageSize !== undefined) {
    qs.push(`$top=${clampGraphPageSize(query.pageSize)}`);
  }
  return `/users?${qs.join('&')}`;
}

/** Free-text people search via `GET /users?$search` (picker suggestions). */
export function buildGraphSearchPath(term: string, top?: number): string {
  const qs = [
    `$search=${encodeURIComponent(buildGraphSearchExpression(term))}`,
    `$select=${buildSelectClause('base', true)}`,
    `$top=${clampGraphSearchTop(top)}`,
    '$count=true',
  ].join('&');
  return `/users?${qs}`;
}

// ── Response validation and mapping ──────────────────────────────────────

/**
 * Validates a Graph collection response and maps it to an
 * {@link IPeoplePage}.
 *
 * Guardrails:
 * - Anything that is not an object carrying a `value` array is an invalid
 *   response and throws a typed `IPeopleServiceError` (`bad-request`) —
 *   the hooks surface it instead of silently rendering an empty list.
 * - `@odata.nextLink` must be a non-empty string when present; a
 *   non-string value is rejected with the same typed error.
 * - `directReports` items are polymorphic directoryObjects: users (and
 *   untyped legacy fixtures) map to people; groups/contacts/etc. are
 *   skipped; `orgContact` entries keep their `personKind`.
 */
export function mapGraphCollectionToPeoplePage(
  payload: unknown,
  operation: string,
  options?: IPersonMappingOptions,
): IPeoplePage<IPerson> {
  if (!isCollectionPayloadShape(payload)) {
    throw invalidResponseError(operation);
  }
  const { '@odata.nextLink': nextLinkValue, '@odata.count': count } = payload;
  const items: IPerson[] = [];
  for (const entry of payload.value ?? []) {
    const person = isGraphDirectoryEntry(entry)
      ? mapGraphDirectoryObjectToPerson(entry, options)
      : undefined;
    if (person) {
      items.push(person);
    }
  }
  let nextLink: string | undefined;
  if (nextLinkValue !== undefined) {
    if (typeof nextLinkValue !== 'string' || nextLinkValue.trim() === '') {
      throw invalidResponseError(operation);
    }
    nextLink = nextLinkValue;
  }
  const result: IPeoplePage<IPerson> = { items, hasMore: Boolean(nextLink) };
  if (nextLink) {
    result.nextPageToken = nextLink;
  }
  if (typeof count === 'number') {
    result.totalCount = count;
  }
  return result;
}

/**
 * Runtime guard for Graph collection responses: the `value` key must be an
 * array. Narrowing happens only here, after the `Array.isArray` check, so
 * the rest of the function works on the typed shape — no structural casts.
 */
function isCollectionPayloadShape(
  payload: unknown,
): payload is IGraphCollectionPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    Array.isArray((payload as IGraphCollectionPayload).value)
  );
}

/** Typed `bad-request` error for a malformed Graph collection response. */
function invalidResponseError(operation: string): IPeopleServiceError {
  return createPeopleServiceError(
    PeopleServiceErrorCode.badRequest,
    `Microsoft Graph returned an invalid response for the "${operation}" request (expected a collection with a "value" array).`,
    { retryable: false },
  );
}

/**
 * Extracts the manager chain from a `$expand=manager($levels=max)` user
 * payload, ordered **top-down** (most senior first), matching the source
 * widget's rendering order. Returns `[]` for top-of-house users.
 *
 * Defensive cycle guard: seeded with the subject so a malformed chain
 * that loops back terminates and excludes the subject.
 */
export function extractTopDownManagerChain(
  user: IGraphUserPayload | undefined,
  options?: IPersonMappingOptions,
): IPerson[] {
  const chainBottomUp: IGraphUserPayload[] = [];
  let current = isChainPayload(user) ? user.manager : undefined;
  const seen = new Set<string>();
  const userId = typeof user?.id === 'string' ? user.id.trim() : '';
  if (userId) {
    seen.add(userId);
  }
  while (current) {
    const currentId = typeof current.id === 'string' ? current.id.trim() : '';
    if (currentId) {
      if (seen.has(currentId)) {
        break;
      }
      seen.add(currentId);
    }
    chainBottomUp.push(current);
    current = unwrapNestedManager(current);
  }

  const persons: IPerson[] = [];
  for (let i = chainBottomUp.length - 1; i >= 0; i -= 1) {
    const person = mapGraphUserToPerson(chainBottomUp[i], options);
    if (person) {
      persons.push(person);
    }
  }
  return persons; // most senior first
}

/**
 * Walks the `$expand=manager($levels=max)` nesting. Runtime validation
 * only: Graph returns `"manager@odata.navigationLink"` for delta payloads
 * or when the expand was rejected, so anything that is not an object ends
 * the chain. The declared {@link IGraphUserPayload} type is self-referencing;
 * the object check keeps untrusted JSON from being trusted blindly.
 */
function unwrapNestedManager(payload: IGraphUserPayload | undefined): IGraphUserPayload | undefined {
  const nested: unknown = payload?.manager;
  return isChainPayload(nested) ? nested : undefined;
}

/** Runtime guard: non-null objects only (no structural assumptions). */
function isChainPayload(value: unknown): value is IGraphUserPayload {
  return typeof value === 'object' && value !== null;
}

// ── Clause construction ───────────────────────────────────────────────────

/**
 * Compiles a validated Graph `$orderby` clause. The column is checked
 * against {@link GRAPH_SORTABLE_USER_PROPERTIES} — never interpolated
 * from arbitrary input — and the direction defaults to ascending.
 * The public `ascending`/`descending` contract values are mapped to the
 * `asc`/`desc` tokens Microsoft Graph actually requires on the wire.
 * Unsupported columns or directions throw a typed `badRequest` error.
 */
export function buildGraphOrderBy(sort: IPeopleSort): string {
  if (
    !GRAPH_SORTABLE_USER_PROPERTIES.includes(
      sort?.column as (typeof GRAPH_SORTABLE_USER_PROPERTIES)[number],
    )
  ) {
    throw createPeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Unsupported sort column "${String(sort?.column)}". Supported columns: ${GRAPH_SORTABLE_USER_PROPERTIES.join(', ')}.`,
      { retryable: false },
    );
  }
  if (sort.direction !== undefined && sort.direction !== 'ascending' && sort.direction !== 'descending') {
    throw createPeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Unsupported sort direction "${String(sort.direction)}". Use 'ascending' or 'descending'.`,
      { retryable: false },
    );
  }
  // Graph wire syntax is `asc`/`desc`, not the contract's long names.
  const direction = sort.direction === 'descending' ? 'desc' : 'asc';
  return `${sort.column} ${direction}`;
}

/**
 * Builds a Graph v1.0 user `$search` expression over the explicitly
 * supported properties (`displayName` and `mail`) per the documented
 * syntax: each property clause carries its own double quotes and the
 * uppercase `OR` operator lives outside them, e.g.
 * `"displayName:ana" OR "mail:ana"`.
 */
export function buildGraphSearchExpression(term: string): string {
  const escaped = escapeGraphSearchLiteral(term);
  return `"displayName:${escaped}" OR "mail:${escaped}"`;
}

/**
 * Escapes free text for embedding inside a Graph `$search` string literal.
 *
 * This is distinct from the OData filter literal escaping in
 * `personSearchFilter` (which doubles single quotes): Graph search strings
 * are double-quoted and escape exactly `\` and `"`, so apostrophes are
 * preserved verbatim (`o'brien` stays intact).
 */
export function escapeGraphSearchLiteral(term: string): string {
  return term.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/** Clamps a directory-search `top` into Graph's accepted range. */
export function clampGraphSearchTop(top?: number): number {
  if (top === undefined) {
    return DEFAULT_GRAPH_SEARCH_TOP;
  }
  return clampGraphPageSize(top);
}

/** Clamps a requested page size into Graph's accepted range. */
export function clampGraphPageSize(pageSize: number): number {
  if (!Number.isFinite(pageSize) || pageSize < 1) {
    return 1;
  }
  return Math.min(Math.floor(pageSize), MAX_GRAPH_PAGE_SIZE);
}