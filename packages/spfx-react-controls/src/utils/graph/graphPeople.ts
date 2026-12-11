// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type {
  IOrganizationDataProvider,
} from '../../people/IOrganizationDataProvider';
import type {
  IPeopleDirectoryProvider,
} from '../../people/IPeopleDirectoryProvider';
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
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import { buildSelectClause, mapGraphDirectoryObjectToPerson, mapGraphUserToPerson } from './GraphPersonMapper';
import type { IGraphUserPayload } from './GraphPersonMapper';
import { toTrustedGraphPath, toUserKey } from './graphNextLink';
import type { GraphCloudName } from './graphNextLink';

/**
 * Graph utilities for the shared People data layer (organization chart and
 * company directory). This module is React-independent: the React-facing
 * layer is the `useGraphPeople` hook (`src/hooks/`), which builds the
 * {@link IGraphGetRequest} seam from the SPFx context and hands it to
 * {@link createGraphPeopleSource}.
 */

/** Minimal request seam over the SPFx Graph client (Graph v1.0). */
export interface IGraphGetRequest {
  /**
   * Executes a GET against Microsoft Graph v1.0.
   * @param path - Path relative to the v1.0 root, e.g. `users/{id}`,
   *   including any `$select`/`$expand` query.
   * @param headers - Optional request headers (e.g. `ConsistencyLevel`).
   */
  get(path: string, headers?: Record<string, string>): Promise<unknown>;
}

/** Headers required by Graph `$expand`/`$count` on collection queries. */
const EVENTUAL_CONSISTENCY_HEADERS = { ConsistencyLevel: 'eventual' } as const;

/**
 * `$search` headers: eventual consistency plus Microsoft's documented
 * workaround for percent-encoded ampersands (`%26`) inside search values —
 * `Prefer: legacySearch=false` makes Graph decode the search expression
 * after URL decoding instead of the buggy legacy path.
 */
const GRAPH_SEARCH_HEADERS = {
  ConsistencyLevel: 'eventual',
  Prefer: 'legacySearch=false',
} as const;

/** Maximum page size Graph accepts for `directReports` navigation. */
const MAX_PAGE_SIZE = 999;

/**
 * Graph-specific allow-list of `/users` columns accepted by `getPeople`
 * `sort`. Deliberately narrower than `SORTABLE_PERSON_PROPERTIES` (the
 * contracts-level list): only these columns are validated as server-side
 * `$orderby` targets here, and anything else is rejected with a typed
 * `badRequest` instead of being sent to Graph.
 */
export const GRAPH_SORTABLE_USER_PROPERTIES = ['displayName', 'userPrincipalName'] as const;

/** Result count used by `searchPeople` when no `top` is supplied. */
const DEFAULT_SEARCH_TOP = 25;

/** Shape of a Graph paged collection response. */
interface IGraphCollectionPayload {
  value?: unknown[];
  '@odata.nextLink'?: string;
  '@odata.count'?: number;
}

/**
 * The typed object returned by {@link createGraphPeopleSource}: every
 * mandatory member of both provider contracts. (Kept structurally
 * equivalent to `IOrganizationDataProvider & IPeopleDirectoryProvider`
 * for precise inference; optional members are intentionally absent.)
 */
export type IGraphPeopleSource = IOrganizationDataProvider & IPeopleDirectoryProvider;

/** Microsoft Graph (v1.0) people data source — the automatic-mode foundation. */
export interface IGraphPeopleRequestOptions {
  /**
   * The Graph request seam. The `useGraphPeople` hook builds it from the
   * SPFx context (`msGraphClientFactory`); tests supply an in-memory stub.
   */
  graphRequest: IGraphGetRequest;
  /**
   * The Graph cloud the source targets. Restricts continuation-token
   * origin validation to that cloud's host. Defaults to `public`;
   * sovereign clouds must be configured explicitly.
   */
  cloud?: GraphCloudName;
}

/**
 * Builds the pure people data source used by the OrganizationChart and
 * CompanyDirectory controls in automatic (Graph) mode: every mandatory
 * member of both provider contracts (`getPerson`, `getManager`,
 * `getManagerChain`, `getDirectReports`, `getPeers`; `getPeople`,
 * `searchPeople`). Optional `searchByPhone` remains unimplemented — the
 * directory control hides the phone-search affordance when it is absent.
 *
 * Contract compliance:
 * - Expected misses (unknown user, missing manager, top-of-house chain,
 *   personless manager page) resolve with `undefined`/`[]`/empty pages;
 *   they never reject.
 * - Unexpected failures reject with a typed `PeopleServiceError`.
 *
 * React-independent: plain closures over the Graph request seam.
 */
export function createGraphPeopleSource(
  options: IGraphPeopleRequestOptions,
): IGraphPeopleSource {
  const graphRequest: IGraphGetRequest = options.graphRequest;
  const cloud = options.cloud;

  async function execute<TResponse>(
    path: string,
    operation: string,
    headers?: Record<string, string>,
  ): Promise<TResponse | undefined> {
    try {
      return (await graphRequest.get(path, headers)) as TResponse;
    } catch (error) {
      if (isGraphNotFound(error)) {
        return undefined; // expected miss per provider contract
      }
      throw toPeopleServiceError(error, operation);
    }
  }

  function toPeoplePage(payload: IGraphCollectionPayload | undefined): IPeoplePage<IPerson> {
    const items: IPerson[] = [];
    for (const entry of payload?.value ?? []) {
      // directReports items are polymorphic directoryObjects: keep users
      // (and untyped legacy fixtures), skip groups/contacts/etc. safely.
      const person = mapGraphDirectoryObjectToPerson(entry);
      if (person) {
        items.push(person);
      }
    }
    const nextLink = typeof payload?.['@odata.nextLink'] === 'string'
      ? payload['@odata.nextLink']
      : undefined;
    const result: IPeoplePage<IPerson> = {
      items,
      hasMore: Boolean(nextLink),
    };
    if (nextLink) {
      result.nextPageToken = nextLink;
    }
    const count = payload?.['@odata.count'];
    if (typeof count === 'number') {
      result.totalCount = count;
    }
    return result;
  }

  /** Resolves one person's full profile; `undefined` when the user does not exist. */
  async function getPerson(userId?: string): Promise<IPerson | undefined> {
    const path = `/${endpoint(userId)}?$select=${buildSelectClause('extended', false)}`;
    const user = await execute<IGraphUserPayload>(path, 'getPerson');
    return mapGraphUserToPerson(user);
  }

  /**
   * Resolves the direct manager of a person; `undefined` when the user has
   * no manager (top of house) or does not exist.
   *
   * Uses collection-safe fields — the manager is consumed as an org-chart
   * node, so single-user detail fields (`aboutMe`/`skills`) are reserved
   * for `getPerson`.
   */
  async function getManager(userId?: string): Promise<IPerson | undefined> {
    const path =
      `/${endpoint(userId)}/manager?$select=${buildSelectClause('extended', true)}`;
    const manager = await execute<IGraphUserPayload>(path, 'getManager');
    return mapGraphUserToPerson(manager);
  }

  /**
   * Resolves the manager chain above a person, ordered **top-down**
   * (most senior first), matching the source widget's
   * `expand=manager($levels=max)` behavior. Returns `[]` for
   * top-of-house users.
   */
  async function getManagerChain(userId?: string): Promise<IPerson[]> {
    const select = buildSelectClause('base', true);
    const path =
      `/${endpoint(userId)}?$select=id&$expand=` +
      `manager($levels=max;$select=${select})`;
    const user = await execute<IGraphUserPayload>(
      path,
      'getManagerChain',
      EVENTUAL_CONSISTENCY_HEADERS,
    );

    const chainBottomUp: IGraphUserPayload[] = [];
    let current = user?.manager;
    // Defensive cycle guard: seeded with the subject so a malformed chain
    // that loops back to the person terminates and excludes them.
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
    return persons; // most senior first — the provider contract
  }

  /**
   * One page of a person's direct reports via
   * `/{me|users/{id}}/directReports`, using server-side pagination.
   *
   * - Collection-safe field projection only (no `aboutMe`/`skills`).
   * - `page.pageToken` is an opaque {@link IPeoplePage.nextPageToken} from
   *   a previous call; it must have come from this source. Continuation
   *   URLs are validated against an allow-listed Graph hosts before use.
   * - Expected misses resolve with an empty page (`items: []`,
   *   `hasMore: false`); they never reject.
   */
  async function getDirectReports(
    userId?: string,
    page?: IPeoplePageRequest,
  ): Promise<IPeoplePage<IPerson>> {
    if (page?.pageToken) {
      // Continuation: the token is a Graph nextLink; validation lives in
      // toTrustedGraphPath (throws badRequest for untrusted origins or
      // tokens issued for a different person).
      const path = toTrustedGraphPath(page.pageToken, {
        expectedUserKey: toUserKey(userId),
        cloud,
      });
      const payload = await execute<IGraphCollectionPayload>(
        path,
        'getDirectReports',
        EVENTUAL_CONSISTENCY_HEADERS,
      );
      return toPeoplePage(payload);
    }

    const query = [`$select=${buildSelectClause('base', true)}`, '$count=true'];
    if (page?.pageSize !== undefined) {
      query.push(`$top=${clampPageSize(page.pageSize)}`);
    }
    const path = `/${endpoint(userId)}/directReports?${query.join('&')}`;
    const payload = await execute<IGraphCollectionPayload>(
      path,
      'getDirectReports',
      EVENTUAL_CONSISTENCY_HEADERS,
    );
    return toPeoplePage(payload);
  }

  /**
   * One page of a person's peers: the other direct reports of the same
   * manager, excluding the person themselves.
   *
   * Composition, per call (including continuations):
   * 1. Resolve the subject's manager (`getManager`) — expected misses and
   *    top-of-house users resolve with an empty page.
   * 2. Resolve the subject's id (lightweight `$select=id` read) so the
   *    exclusion filter works for both guid and UPN input identities.
   * 3. Page the manager's direct reports through `getDirectReports`.
   *    Re-resolving the manager on every call keeps continuation safety:
   *    token subjects are validated against the *current* manager, so a
   *    token issued for a different manager is rejected instead of
   *    leaking another branch's reports.
   *
   * Pages whose only entry is the subject keep `hasMore`/`nextPageToken`
   * so server-side pagination stays correct after client-side filtering;
   * `totalCount` is omitted because the exclusion count is unknown when
   * `@odata.count` includes the subject.
   */
  async function getPeers(userId?: string, page?: IPeoplePageRequest): Promise<IPeoplePage<IPerson>> {
    const manager = await getManager(userId);
    if (!manager?.id) {
      return { items: [], hasMore: false };
    }
    const subject = await execute<IGraphUserPayload>(
      `/${endpoint(userId)}?$select=id`,
      'getPeers',
    );
    if (!subject?.id) {
      return { items: [], hasMore: false };
    }

    const reports = await getDirectReports(manager.id, page);
    const items = reports.items.filter((person) => person.id !== subject.id);
    const result: IPeoplePage<IPerson> = {
      items,
      hasMore: reports.hasMore,
    };
    if (reports.nextPageToken) {
      result.nextPageToken = reports.nextPageToken;
    }
    return result;
  }

  /**
   * One page of the company directory via the paged `GET /users`
   * collection.
   *
   * - Collection-safe field projection and server-side pagination; the
   *   `pageToken` is a validated Graph `@odata.nextLink` scoped to the
   *   `/users` collection (the filter travels inside the Graph-issued
   *   token, so continuations never re-escape).
   * - `filter` is **always** treated as untrusted free text: it is compiled
   *   into an escaped, allow-listed `$filter` by `buildGraphPeopleFilter`
   *   (Graph-specific property subset — there is no OData passthrough here,
   *   and the shared transport-agnostic builder is deliberately not used
   *   because its property list includes clauses Graph v1.0 rejects).
   *   Empty / whitespace-only filters are unfiltered listing.
   * - `sort` is validated against the Graph-specific allow-list
   *   ({@link GRAPH_SORTABLE_USER_PROPERTIES}); unsupported columns or
   *   directions are rejected with a typed `badRequest` rather than
   *   silently ignored. Sort applies to the first page only — Graph
   *   continuation tokens embed `$orderby` verbatim.
   */
  async function getPeople(query?: IPeopleQuery): Promise<IPeoplePage<IPerson>> {
    if (query?.pageToken) {
      const path = toTrustedGraphPath(query.pageToken, {
        collection: 'users',
        cloud,
      });
      const payload = await execute<IGraphCollectionPayload>(
        path,
        'getPeople',
        EVENTUAL_CONSISTENCY_HEADERS,
      );
      return toPeoplePage(payload);
    }

    const qs = [`$select=${buildSelectClause('base', true)}`, '$count=true'];
    // Graph-specific allow-listed free-text builder: never uses the shared
    // transport-agnostic builder, whose property list includes clauses
    // Graph v1.0 rejects (see graphUserFilter for the audit).
    const filter = buildGraphPeopleFilter(query?.filter ?? '');
    if (filter) {
      // Single percent-encoding of the whole escaped filter value.
      qs.push(`$filter=${encodeURIComponent(filter)}`);
    }
    if (query?.sort !== undefined) {
      // Graph documents "$orderby=displayName desc" on the wire; the whole
      // clause is a query parameter value and must be percent-encoded once
      // (the space becomes %20). Column/direction are allow-listed safe
      // tokens, so encoding cannot alter them.
      qs.push(`$orderby=${encodeURIComponent(buildGraphOrderBy(query.sort))}`);
    }
    if (query?.pageSize !== undefined) {
      qs.push(`$top=${clampPageSize(query.pageSize)}`);
    }
    const payload = await execute<IGraphCollectionPayload>(
      `/users?${qs.join('&')}`,
      'getPeople',
      EVENTUAL_CONSISTENCY_HEADERS,
    );
    return toPeoplePage(payload);
  }

  /**
   * Lightweight free-text people search (picker suggestions) via
   * `GET /users?$search`. Completes `IPeopleDirectoryProvider`; optional
   * `searchByPhone` remains unimplemented.
   *
   * - The term is **always** treated as untrusted free text: it is
   *   expanded into an explicit `"displayName:<term>" OR "mail:<term>"`
   *   property expression, escaped for the Graph search string literal by
   *   `escapeGraphSearchLiteral` (no OData filter quoting), then
   *   percent-encoded as a query parameter value. Host-supplied OData
   *   passthrough (`allowODataFilter`) is deliberately not offered here.
   * - Empty / whitespace-only terms resolve to `[]` without any request —
   *   shared with the contracts layer via the same trim semantics.
   * - `top` clamps to Graph's accepted range; Graph's default page size
   *   applies when omitted.
   * - Collection-safe fields; `$count=true` and `$search` both require the
   *   `ConsistencyLevel: eventual` header, and `$search` additionally sends
   *   `Prefer: legacySearch=false` so Graph handles percent-encoded `%26`
   *   ampersands correctly.
   */
  async function searchPeople(term: string, top?: number): Promise<IPerson[]> {
    if (!term || !term.trim()) {
      return [];
    }

    const qs = [
      `$search=${encodeURIComponent(buildGraphSearchExpression(term))}`,
      `$select=${buildSelectClause('base', true)}`,
      `$top=${clampSearchTop(top)}`,
      '$count=true',
    ].join('&');
    const payload = await execute<IGraphCollectionPayload>(
      `/users?${qs}`,
      'searchPeople',
      GRAPH_SEARCH_HEADERS,
    );
    return toPeoplePage(payload).items;
  }

  return {
    getPerson,
    getManager,
    getManagerChain,
    getDirectReports,
    getPeers,
    getPeople,
    searchPeople,
  };
}

/**
 * Compiles a validated Graph `$orderby` clause. The column is checked
 * against {@link GRAPH_SORTABLE_USER_PROPERTIES} — never interpolated
 * from arbitrary input — and the direction defaults to ascending.
 * The public `ascending`/`descending` contract values are mapped to the
 * `asc`/`desc` tokens Microsoft Graph actually requires on the wire.
 * Unsupported columns or directions throw a typed `badRequest` error.
 */
function buildGraphOrderBy(sort: IPeopleSort): string {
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

/** `me` for the current user, otherwise `users/{id}` (id/UPN both valid). */
function endpoint(userId?: string): string {
  const trimmed = userId?.trim();
  return trimmed ? `users/${encodeGraphSegment(trimmed)}` : 'me';
}

/**
 * Builds a Graph v1.0 user `$search` expression over the explicitly
 * supported properties (`displayName` and `mail`) per the documented
 * syntax: each property clause carries its own double quotes and the
 * uppercase `OR` operator lives outside them, e.g.
 * `"displayName:ana" OR "mail:ana"`.
 */
function buildGraphSearchExpression(term: string): string {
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
function escapeGraphSearchLiteral(term: string): string {
  return term
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

/** Clamps a `searchPeople` top into Graph's accepted range. */
function clampSearchTop(top?: number): number {
  if (top === undefined) {
    return DEFAULT_SEARCH_TOP;
  }
  return clampPageSize(top);
}

/** Clamps a requested page size into Graph's accepted range. */
function clampPageSize(pageSize: number): number {
  if (!Number.isFinite(pageSize) || pageSize < 1) {
    return 1;
  }
  return Math.min(Math.floor(pageSize), MAX_PAGE_SIZE);
}

/** URL-encodes a Graph path segment (UPNs may contain `@`, ids are guid-safe). */
function encodeGraphSegment(segment: string): string {
  return encodeURIComponent(segment);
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