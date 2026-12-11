// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type {
  IPeopleProfileProvider,
} from '../IPeopleProfileProvider';
import type { IPerson } from '../IPerson';
import { PeopleServiceError, PeopleServiceErrorCode } from '../PeopleServiceError';
import type { IGraphGetRequest, IGraphRequestOptions } from './GraphRequest';
import { resolveGraphRequest } from './GraphRequest';
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import { buildSelectClause, mapGraphUserToPerson } from './GraphPersonMapper';
import type { IGraphUserPayload } from './GraphPersonMapper';

/** Headers required by Graph `$expand` navigation on collection queries. */
const EVENTUAL_CONSISTENCY_HEADERS = { ConsistencyLevel: 'eventual' } as const;

/**
 * Microsoft Graph (v1.0) implementation of {@link IPeopleProfileProvider} —
 * the automatic-mode profile foundation shared by the future
 * OrganizationChart and CompanyDirectory controls.
 *
 * Implements only {@link IPeopleProfileProvider}: organization
 * (`getDirectReports`/`getPeers`) and directory (`getPeople`/`searchPeople`)
 * capabilities land in later phases and deliberately do not exist yet.
 *
 * Contract compliance:
 * - Expected misses (unknown user, missing manager, top-of-house chain)
 *   resolve with `undefined`/`[]`; they never reject.
 * - Unexpected failures reject with {@link PeopleServiceError}.
 */
export class GraphPeopleProfileProvider implements IPeopleProfileProvider {
  private readonly graphRequest: IGraphGetRequest;

  constructor(options: IGraphRequestOptions) {
    if (!options?.context && !options?.graphRequest) {
      throw new PeopleServiceError(
        PeopleServiceErrorCode.contextUnavailable,
        'GraphPeopleProfileProvider requires an SPFx context or a custom graphRequest.',
      );
    }
    this.graphRequest = resolveGraphRequest(options);
  }

  /** Resolves one person's full profile; `undefined` when the user does not exist. */
  async getPerson(userId?: string): Promise<IPerson | undefined> {
    const path = `/${endpoint(userId)}?$select=${buildSelectClause('extended', false)}`;
    const user = await this.execute<IGraphUserPayload>(path, 'getPerson');
    return mapGraphUserToPerson(user);
  }

  /**
   * Resolves the direct manager of a person; `undefined` when the user has
   * no manager (top of house) or does not exist.
   *
   * Uses collection-safe fields — the manager is consumed as an org-chart
   * node, so single-user detail fields (`aboutMe`/`skills`) are reserved
   * for {@link getPerson}.
   */
  async getManager(userId?: string): Promise<IPerson | undefined> {
    const path =
      `/${endpoint(userId)}/manager?$select=${buildSelectClause('extended', true)}`;
    const manager = await this.execute<IGraphUserPayload>(path, 'getManager');
    return mapGraphUserToPerson(manager);
  }

  /**
   * Resolves the manager chain above a person, ordered **top-down**
   * (most senior first), matching the source widget's
   * `expand=manager($levels=max)` behavior. Returns `[]` for
   * top-of-house users.
   */
  async getManagerChain(userId?: string): Promise<IPerson[]> {
    const select = buildSelectClause('base', true);
    const path =
      `/${endpoint(userId)}?$select=id&$expand=` +
      `manager($levels=max;$select=${select})`;
    const user = await this.execute<IGraphUserPayload>(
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

  private async execute<TResponse>(
    path: string,
    operation: string,
    headers?: Record<string, string>,
  ): Promise<TResponse | undefined> {
    try {
      return (await this.graphRequest.get(path, headers)) as TResponse;
    } catch (error) {
      if (isGraphNotFound(error)) {
        return undefined; // expected miss per provider contract
      }
      throw toPeopleServiceError(error, operation);
    }
  }
}

/** `me` for the current user, otherwise `users/{id}` (id/UPN both valid). */
function endpoint(userId?: string): string {
  const trimmed = userId?.trim();
  return trimmed ? `users/${encodeGraphSegment(trimmed)}` : 'me';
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