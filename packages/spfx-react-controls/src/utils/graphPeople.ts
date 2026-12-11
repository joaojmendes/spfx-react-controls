// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type {
  IPeoplePage,
  IPeoplePageRequest,
  IPeopleQuery,
  IPeopleSort,
} from '../../people/IPeoplePage';
import type { IPerson } from '../../people/IPerson';
import {
  PeopleServiceErrorCode,
  createPeopleServiceError,
} from '../../people/PeopleServiceError';
import { buildGraphPeopleFilter } from './graphUserFilter';
import {
  buildSelectClause,
  mapGraphDirectoryObjectToPerson,
  mapGraphUserToPerson,
} from './GraphPersonMapper';
import type { IGraphUserPayload } from './GraphPersonMapper';
import type { GraphCloudName } from './graphNextLink';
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
 * - Invalid Graph collection responses produce typed `PeopleServiceError`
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

/** Shape of a Graph paged collection response (validated before mapping). */
export interface IGraphCollectionPayload {
  value?: unknown[];
  '@odata.nextLink'?: string;
  '@odata.count'?: number;
}

// ── Client-acquisition seam shape (built in the React layer) ─────────────

/**
 * Structural subset of the Graph JS SDK client used by the people data
 * hooks. Declared in utils because it describes the transport the pure
 * path builders target; the hook that acquires the client is typed with
 * `MSGraphClientV3` and structurally satisfies this shape.
 */
export interface IGraphClientLike {
  api(path: string): {
    header(name: string, value: string): unknown;
    get(): Promise<unknown>;
  };
}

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
  cloud?: GraphCloudName,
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
  cloud?: GraphCloudName,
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
 *   response and throws a typed `PeopleServiceError` (`bad-request`) —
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
): IPeoplePage<IPerson> {
  if (typeof payload !== 'object' || payload === null || !Array.isArray((payload as IGraphCollectionPayload).value)) {
    throw invalidResponseError(operation);
  }
  const collection = payload as IGraphCollectionPayload;
  const items: IPerson[] = [];
  for (const entry of collection.value) {
    const person = mapGraphDirectoryObjectToPerson(entry);
    if (person) {
      items.push(person);
    }
  }
  const nextLinkValue = collection['@odata.nextLink'];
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
  const count = collection['@odata.count'];
  if (typeof count === 'number') {
    result.totalCount = count;
  }
  return result;
}

/** Typed `bad-request` error for a malformed Graph collection response. */
function invalidResponseError(operation: string): PeopleServiceError {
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
export function extractTopDownManagerChain(user: IGraphUserPayload | undefined): IPerson[] {
  const chainBottomUp: IGraphUserPayload[] = [];
  let current = user?.manager;
  const seen = new Set<string>(user?.id ? [user.id] : []);
  while (current) {
    if (current.id) {
      if (seen.has(current.id)) {
        break;
      }
      seen.add(current.id);
    }
    chainBottomUp.push(current);
    current = unwrapNestedManager(current);
  }

  const persons: IPerson[] = [];
  for (let i = chainBottomUp.length - 1; i >= 0; i -= 1) {
    const person = mapGraphUserToPerson(chainBottomUp[i]);
    if (person) {
      persons.push(person);
    }
  }
  return persons; // most senior first
}

/** Walks the typed nesting of `$expand=manager($levels=max)` responses. */
function unwrapNestedManager(
  payload: IGraphUserPayload & { manager?: unknown } | undefined,
): (IGraphUserPayload & { manager?: unknown }) | undefined {
  const nested = payload?.manager as unknown;
  if (typeof nested === 'object' && nested !== null) {
    return nested as IGraphUserPayload & { manager?: unknown };
  }
  // Graph returns `"manager@odata.navigationLink"` for delta payloads or
  // when the expand was rejected; anything non-object ends the chain.
  return undefined;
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