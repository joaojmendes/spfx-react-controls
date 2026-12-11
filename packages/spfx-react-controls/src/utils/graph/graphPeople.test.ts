// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGraphPeopleProvider } from './GraphPeopleProfileProvider';
import type { IGraphGetRequest } from './GraphRequest';
import { buildSelectClause, mapGraphUserToPerson } from './GraphPersonMapper';
import type { IGraphUserPayload } from './GraphPersonMapper';
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import { GRAPH_FILTER_UNSUPPORTED_PROPERTIES } from './graphUserFilter';
import type { PeopleServiceError } from '../../../people/PeopleServiceError';
import {
  PeopleServiceErrorCode,
  isPeopleServiceError,
  createPeopleServiceError,
} from '../../../people/PeopleServiceError';
import { PERSON_COLLECTION_FIELDS } from '../../../people/IPerson';

interface IRecordedRequest {
  path: string;
  headers?: Record<string, string>;
}

type IFakeGraphRequest = IGraphGetRequest & { requests: IRecordedRequest[] };

/** Factory for the in-memory Graph stub recording every request and replaying fixtures. */
function makeFakeGraphRequest(responder: (path: string) => unknown): IFakeGraphRequest {
  const requests: IRecordedRequest[] = [];
  return {
    requests,
    get(path: string, headers?: Record<string, string>): Promise<unknown> {
      requests.push({ path, headers });
      const response = responder(path);
      return response instanceof Promise ? response : Promise.resolve(response);
    },
  };
}

function createUser(overrides: Partial<IGraphUserPayload> & { id: string }): IGraphUserPayload {
  return {
    displayName: 'Test User',
    userPrincipalName: `${overrides.id}@contoso.com`,
    ...overrides,
  };
}

function graphError(status: number, code: string, message = 'graph failure'): Error & { status: number; body?: unknown } {
  const error = new Error(message) as Error & { status: number; body?: unknown };
  error.status = status;
  error.body = { error: { code, message } };
  return error;
}

/** Parses a request path into collection + decoded query params. */
function parseQueryParams(path: string) {
  const mark = path.indexOf('?');
  const collection = mark === -1 ? path : path.slice(0, mark);
  const params = new URLSearchParams(mark === -1 ? '' : path.slice(mark + 1));
  return { collection, params };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('buildSelectClause', () => {
  it('never emits detail fields on collection projections', () => {
    // Even if a caller asks for extended on a collection, aboutMe/skills
    // must not leak into $select (Graph rejects them with HTTP 400).
    expect(buildSelectClause('extended', true)).toBe(
      PERSON_COLLECTION_FIELDS.join(','),
    );
  });

  it('includes detail fields only for single-user extended reads', () => {
    const clause = buildSelectClause('extended', false);
    expect(clause).toContain('aboutMe');
    expect(clause).toContain('skills');
  });

  it('base projection is collection-safe for both modes', () => {
    expect(buildSelectClause('base', true)).toBe(PERSON_COLLECTION_FIELDS.join(','));
    expect(buildSelectClause('base', false)).toBe(PERSON_COLLECTION_FIELDS.join(','));
  });
});

describe('mapGraphUserToPerson', () => {
  it('maps core fields and omits absent optionals', () => {
    const person = mapGraphUserToPerson({ id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' });
    expect(person).toEqual({ id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' });
  });

  it('preserves managerId and detail fields when present', () => {
    const person = mapGraphUserToPerson({
      id: 'u1',
      managerId: 'manager-1',
      aboutMe: 'bio',
      skills: ['react'],
      businessPhones: ['+351111'],
    });
    expect(person?.managerId).toBe('manager-1');
    expect(person?.aboutMe).toBe('bio');
    expect(person?.skills).toEqual(['react']);
  });

  it('returns undefined for payloads without id (contract requires id)', () => {
    expect(mapGraphUserToPerson({ displayName: 'no id' })).toBeUndefined();
    expect(mapGraphUserToPerson(undefined)).toBeUndefined();
  });
});

describe('isGraphNotFound / toPeopleServiceError', () => {
  it('detects 404 by status and by miss codes', () => {
    expect(isGraphNotFound(graphError(404, 'AnyCode'))).toBe(true);
    expect(isGraphNotFound({ code: 'Request_ResourceNotFound' })).toBe(true);
    expect(isGraphNotFound(graphError(500, 'InternalServerError'))).toBe(false);
  });

  it('classifies permission, throttling, bad request, network and unknown', () => {
    expect(toPeopleServiceError(graphError(403, 'Forbidden'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.permissionDenied,
    );
    expect(toPeopleServiceError(graphError(429, 'TooManyRequests'), 'getPerson').retryable).toBe(true);
    expect(toPeopleServiceError(graphError(400, 'BadRequest'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.badRequest,
    );
    expect(toPeopleServiceError(new TypeError('Failed to fetch'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.network,
    );
    expect(toPeopleServiceError('weird', 'getPerson').code).toBe(PeopleServiceErrorCode.unknown);
  });

  it('passes through existing typed errors unchanged and keeps them recognizable', () => {
    const original = createPeopleServiceError(PeopleServiceErrorCode.throttled, 'slow down');
    expect(toPeopleServiceError(original, 'getPerson')).toBe(original);
    expect(isPeopleServiceError(original)).toBe(true);
    expect(isPeopleServiceError(toPeopleServiceError(graphError(401, 'Unauthorized'), 'x'))).toBe(true);
  });
});

describe('GraphPeopleProfileProvider', () => {
  describe('getPerson', () => {
    it('requests /me with extended single-user select when no id is given', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'me-1', mail: 'me@contoso.com' }));
      const provider = createGraphPeopleProvider({
        graphRequest: fake,
      });

      const person = await provider.getPerson();

      expect(person?.id).toBe('me-1');
      expect(person?.mail).toBe('me@contoso.com');
      const [request] = fake.requests;
      expect(request.path.startsWith('/me?$select=')).toBe(true);
      expect(request.path).toContain('aboutMe'); // detail fields reserved for single reads
      expect(request.path).toContain('skills');
    });

    it('requests /users/{id} and percent-encodes UPNs', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'u2' }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPerson('ana.costa@contoso.com');

      expect(fake.requests[0].path.startsWith('/users/ana.costa%40contoso.com?$select=')).toBe(true);
    });

    it('resolves undefined for unknown users (404 is an expected miss)', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(404, 'Request_ResourceNotFound', 'User not found');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPerson('ghost')).resolves.toBeUndefined();
    });

    it('wraps permission failures in PeopleServiceError', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(403, 'Forbidden');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const error = await provider.getPerson().catch((e: unknown) => e);
      expect(isPeopleServiceError(error)).toBe(true);
      expect((error as PeopleServiceError).code).toBe(PeopleServiceErrorCode.permissionDenied);
    });

    it('wraps throttling with retryable=true', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(429, 'TooManyRequests');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const error = await provider.getPerson().catch((e: unknown) => e);
      expect(isPeopleServiceError(error)).toBe(true);
      expect((error as PeopleServiceError).retryable).toBe(true);
    });
  });

  describe('getManager', () => {
    it('requests the manager navigation on /me', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'boss', displayName: 'Boss' }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const manager = await provider.getManager();

      expect(manager?.displayName).toBe('Boss');
      expect(fake.requests[0].path).toMatch(/^\/me\/manager\?\$select=/);
    });

    it('uses collection-safe fields (no aboutMe/skills)', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'boss' }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getManager();

      const [request] = fake.requests;
      expect(request.path).not.toContain('aboutMe');
      expect(request.path).not.toContain('skills');
      // The remaining projection matches PERSON_COLLECTION_FIELDS exactly.
      expect(request.path).toContain(`$select=${PERSON_COLLECTION_FIELDS.join(',')}`);
    });

    it('requests the manager navigation on /users/{id}/manager', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'boss' }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getManager('u1');

      expect(fake.requests[0].path.startsWith('/users/u1/manager?')).toBe(true);
    });

    it('resolves undefined when the user has no manager', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(404, 'ResourceNotFound', 'Manager not found');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getManager('ceo')).resolves.toBeUndefined();
    });
  });

  describe('getManagerChain', () => {
    it('orders the chain top-down (most senior first)', async () => {
      // Graph expand returns the immediate manager nested with his own manager.
      const fake = makeFakeGraphRequest(() =>
        createUser({
          id: 'user',
          manager: createUser({
            id: 'vp',
            manager: createUser({ id: 'ceo' }),
          }),
        }),
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const chain = await provider.getManagerChain('user');

      expect(chain.map((p) => p.id)).toEqual(['ceo', 'vp']);
    });

    it('uses $expand=manager($levels=max) with collection-safe select and eventual consistency', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'user' }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getManagerChain('user');

      const [request] = fake.requests;
      expect(request.path).toContain('$expand=manager($levels=max;$select=');
      expect(request.path).toContain('$select=id');
      expect(request.path).not.toContain('aboutMe'); // collection-safe inside $expand
      expect(request.headers?.ConsistencyLevel).toBe('eventual');
    });

    it('resolves an empty chain for top-of-house users', async () => {
      const fake = makeFakeGraphRequest(() => createUser({ id: 'ceo' })); // no manager
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getManagerChain('ceo')).resolves.toEqual([]);
    });

    it('stops on cyclic expand payloads', async () => {
      const vp: IGraphUserPayload = createUser({ id: 'vp' });
      const user: IGraphUserPayload = createUser({ id: 'user', manager: vp });
      (vp as { manager?: unknown }).manager = user; // cycle
      const fake = makeFakeGraphRequest(() => user);
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getManagerChain('user')).resolves.toHaveLength(1);
    });
  });

  describe('getDirectReports', () => {
    const pageLink = 'https://graph.microsoft.com/v1.0/users/u2/directReports?$skiptoken=xyz';

    it('requests /me/directReports with collection-safe select on the first page', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'r1' }), createUser({ id: 'r2' })],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getDirectReports();

      expect(result.items.map((p) => p.id)).toEqual(['r1', 'r2']);
      expect(result.hasMore).toBe(false);
      expect(result.nextPageToken).toBeUndefined();
      const [request] = fake.requests;
      expect(request.path.startsWith('/me/directReports?$select=')).toBe(true);
      expect(request.path).toContain(`$select=${PERSON_COLLECTION_FIELDS.join(',')}`);
      expect(request.path).toContain('$count=true');
      expect(request.path).not.toContain('aboutMe');
      expect(request.headers?.ConsistencyLevel).toBe('eventual');
    });

    it('requests /users/{id}/directReports with clamped $top', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getDirectReports('u1', { pageSize: 5 });

      expect(fake.requests[0].path).toContain('/users/u1/directReports?');
      expect(fake.requests[0].path).toContain('$top=5');
    });

    it('follows @odata.nextLink for subsequent pages', async () => {
      const fake = makeFakeGraphRequest((path) =>
        path.includes('$skiptoken=xyz')
          ? { value: [createUser({ id: 'r3' })] }
          : {
              value: [createUser({ id: 'r1' })],
              '@odata.nextLink': pageLink,
            },
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const first = await provider.getDirectReports('u2');
      expect(first.hasMore).toBe(true);
      expect(first.nextPageToken).toBe(pageLink);

      // Same user as the first page: the token's subject (`u2`) matches.
      const second = await provider.getDirectReports('u2', { pageToken: first.nextPageToken });
      expect(second.items.map((p) => p.id)).toEqual(['r3']);
      expect(second.hasMore).toBe(false);

      // The continuation uses the nextLink path verbatim (no re-built query).
      expect(fake.requests[1].path).toBe('/users/u2/directReports?$skiptoken=xyz');
    });

    it('returns totalCount from $odata.count when present', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'r1' })],
        '@odata.count': 42,
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getDirectReports()).resolves.toMatchObject({ totalCount: 42 });
    });

    it('resolves an empty page for users without reports', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getDirectReports('iceman')).resolves.toEqual({
        items: [],
        hasMore: false,
      });
    });

    it('resolves an empty page when the user does not exist (404)', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(404, 'Request_ResourceNotFound', 'User not found');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getDirectReports('ghost')).resolves.toEqual({
        items: [],
        hasMore: false,
      });
    });

    it('propagates permission failures as PeopleServiceError', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(403, 'Forbidden');
      });
      await expect(
        createGraphPeopleProvider({ graphRequest: fake }).getDirectReports(),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.permissionDenied });
    });

    it('propagates throttling with retryable=true', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(429, 'TooManyRequests');
      });
      const error = await createGraphPeopleProvider({ graphRequest: fake })
        .getDirectReports()
        .catch((e: unknown) => e);
      expect(isPeopleServiceError(error)).toBe(true);
      expect((error as PeopleServiceError).retryable).toBe(true);
    });

    it('keeps only user directoryObjects and skips groups/contacts/incomplete entries', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [
          { '@odata.type': '#microsoft.graph.user', id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' },
          { '@odata.type': '#microsoft.graph.group', id: 'g1', displayName: 'All Staff' },
          { '@odata.type': '#microsoft.graph.contact', id: 'c1', displayName: 'External' },
          { '@odata.type': '#microsoft.graph.servicePrincipal', id: 's1', displayName: 'Contoso App' },
          { '@odata.type': '#microsoft.graph.user', displayName: 'No id' }, // incomplete
          { id: 'u2', displayName: 'Legacy', userPrincipalName: 'legacy@contoso.com' }, // untyped fixture
          'garbage',
        ],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getDirectReports('u1');

      expect(result.items.map((p) => p.id)).toEqual(['u1', 'u2']);
    });

    it('rejects cross-user continuation tokens before issuing a request', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      // pageLink was issued for users/u2 but is replayed for u1.
      await expect(
        provider.getDirectReports('u1', { pageToken: pageLink }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
      expect(fake.requests).toHaveLength(0);
    });

    it('rejects a /me continuation token replayed into an explicit-user request', async () => {
      const meLink = 'https://graph.microsoft.com/v1.0/me/directReports?$skiptoken=me1';
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(
        provider.getDirectReports('u1', { pageToken: meLink }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
      expect(fake.requests).toHaveLength(0);
    });

    it('accepts a /me normalization of a current-user continuation', async () => {
      const meLink = 'https://graph.microsoft.com/v1.0/me/directReports?$skiptoken=me1';
      const fake = makeFakeGraphRequest((path) =>
        path.includes('$skiptoken=me1')
          ? { value: [createUser({ id: 'r2' })] }
          : { value: [createUser({ id: 'r1' })], '@odata.nextLink': meLink },
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const first = await provider.getDirectReports();
      const second = await provider.getDirectReports(undefined, {
        pageToken: first.nextPageToken,
      });
      expect(second.items.map((p) => p.id)).toEqual(['r2']);
      expect(fake.requests[1].path).toBe('/me/directReports?$skiptoken=me1');
    });

    it('keeps partial profiles that carry a display identity, skipping id-only entries', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [
          { '@odata.type': '#microsoft.graph.user', id: 'u1', displayName: 'Ana' }, // partial but named
          { id: 'u2' }, // minimal projection: id only — not renderable
        ],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getDirectReports('u1');
      expect(result.items.map((p) => p.id)).toEqual(['u1']);
    });

    it('skips directoryObject entries without any display identity', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [
          { '@odata.type': '#microsoft.graph.user', id: 'n1' }, // id only, typed
          { '@odata.type': '#microsoft.graph.user', id: 'n2', displayName: '   ' }, // blank
          { '@odata.type': '#microsoft.graph.user', id: 'n3', userPrincipalName: 'x@y.z' }, // UPN counts
        ],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getDirectReports('u1');
      expect(result.items.map((p) => p.id)).toEqual(['n3']);
    });

    it('rejects untrusted continuation tokens before issuing a request', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(
        provider.getDirectReports('u1', {
          pageToken: 'https://evil.example.com/v1.0/users/u1/directReports',
        }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });

      expect(fake.requests).toHaveLength(0); // no request reached the seam
    });
  });

  describe('getPeers', () => {
    /** Responder covering the standard manager + subject + reports flow. */
    function peerResponder(pages: Record<string, unknown>, manager = createUser({ id: 'm1', displayName: 'Mgr' })) {
      return (path: string) => {
        if (path.startsWith('/users/u1/manager')) {
          return manager;
        }
        if (path === '/users/u1?$select=id') {
          return createUser({ id: 'u1' });
        }
        for (const [marker, payload] of Object.entries(pages)) {
          if (path.includes(marker)) {
            return payload;
          }
        }
        return { value: [] };
      };
    }

    it('excludes the subject from the manager direct reports', async () => {
      const fake = makeFakeGraphRequest(
        peerResponder({
          '/users/m1/directReports': {
            value: [createUser({ id: 'u1' }), createUser({ id: 'u2' }), createUser({ id: 'u3' })],
          },
        }),
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getPeers('u1');
      expect(result.items.map((p) => p.id)).toEqual(['u2', 'u3']);
      expect(result.hasMore).toBe(false);
      expect(result.totalCount).toBeUndefined();
      // Resolves manager, then subject id, then pages the manager's reports.
      expect(fake.requests[0].path).toContain('/users/u1/manager');
      expect(fake.requests[1].path).toBe('/users/u1?$select=id');
      expect(fake.requests[2].path).toContain('/users/m1/directReports');
    });

    it('works in current-user mode (/me)', async () => {
      const fake = makeFakeGraphRequest((path) => {
        if (path.startsWith('/me/manager')) {
          return createUser({ id: 'm1', displayName: 'Mgr' });
        }
        if (path === '/me?$select=id') {
          return createUser({ id: 'u1' });
        }
        return { value: [createUser({ id: 'u2' })] };
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getPeers();
      expect(result.items.map((p) => p.id)).toEqual(['u2']);
      expect(fake.requests[0].path).toContain('/me/manager');
      expect(fake.requests[2].path).toContain('/users/m1/directReports');
    });

    it('resolves an empty page for top-of-house users without issuing report requests', async () => {
      const fake = makeFakeGraphRequest((path) =>
        path.startsWith('/users/u1/manager') ? { value: [] } : createUser({ id: 'u1' }),
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPeers('u1')).resolves.toEqual({
        items: [],
        hasMore: false,
      });
      expect(fake.requests).toHaveLength(1); // only the manager read
    });

    it('resolves an empty page when the person does not exist', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw graphError(404, 'ResourceNotFound');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPeers('ghost')).resolves.toEqual({
        items: [],
        hasMore: false,
      });
    });

    it('paginates over the manager reports and excludes the subject', async () => {
      // Page 1 contains only the subject (excluded client-side) plus a
      // continuation; pagination state must survive the filtering.
      const fake = makeFakeGraphRequest(
        (path) => {
          if (path.startsWith('/users/u1/manager')) {
            return createUser({ id: 'm1', displayName: 'Mgr' });
          }
          if (path === '/users/u1?$select=id') {
            return createUser({ id: 'u1' });
          }
          if (path.includes('$skiptoken')) {
            return { value: [createUser({ id: 'u3' }), createUser({ id: 'u4' })] };
          }
          return {
            value: [createUser({ id: 'u1' })],
            '@odata.nextLink':
              'https://graph.microsoft.com/v1.0/users/m1/directReports?$skiptoken=p2',
          };
        },
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const first = await provider.getPeers('u1');
      expect(first.items).toHaveLength(0); // only the subject was on page 1
      expect(first.hasMore).toBe(true);
      expect(first.nextPageToken).toBeDefined();

      const second = await provider.getPeers('u1', { pageToken: first.nextPageToken });
      expect(second.items.map((p) => p.id)).toEqual(['u3', 'u4']);
      expect(second.hasMore).toBe(false);

      // Continuations re-validate against the current manager (m1).
      const continuation = fake.requests.at(-1)?.path ?? '';
      expect(continuation).toBe('/users/m1/directReports?$skiptoken=p2');
    });

    it('rejects continuation tokens issued for another manager without requesting them', async () => {
      const fake = makeFakeGraphRequest(
        peerResponder({}), // manager m1 + subject u1, no report fixtures
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const foreignToken =
        'https://graph.microsoft.com/v1.0/users/u9/directReports?$skiptoken=evil';
      await expect(
        provider.getPeers('u1', { pageToken: foreignToken }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });

      // No request ever replayed the foreign token.
      for (const { path } of fake.requests) {
        expect(path).not.toContain('$skiptoken=evil');
      }
    });

    it('rejects untrusted continuation hosts before replaying them', async () => {
      const fake = makeFakeGraphRequest(
        peerResponder({}),
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(
        provider.getPeers('u1', {
          pageToken: 'https://evil.example.com/v1.0/users/m1/directReports',
        }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
    });

    it('fails with a typed error when the direct reports page fails', async () => {
      const fake = makeFakeGraphRequest((path) => {
        if (path.startsWith('/users/u1/manager')) {
          return createUser({ id: 'm1' });
        }
        if (path === '/users/u1?$select=id') {
          return createUser({ id: 'u1' });
        }
        throw graphError(401, 'InvalidAuthenticationToken');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPeers('u1')).rejects.toMatchObject({
        code: PeopleServiceErrorCode.permissionDenied,
      });
    });
  });

  describe('getPeople', () => {
    const usersPageLink =
      'https://graph.microsoft.com/v1.0/users?$skiptoken=abc';

    it('requests the first /users page with collection-safe fields, $top and $count', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'u1' }), createUser({ id: 'u2' })],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getPeople({ pageSize: 25 });
      expect(fake.requests).toHaveLength(1);
      const { path, headers } = fake.requests[0];
      expect(path).toMatch(/^\/users\?/);
      expect(path).toContain('$top=25');
      expect(path).toContain('$count=true');
      // Collection-safe projection: no single-user detail fields.
      expect(path).toContain(
        `$select=${buildSelectClause('base', true)}`,
      );
      expect(path).not.toContain('aboutMe');
      expect(path).not.toContain('skills');
      expect(headers).toMatchObject({ ConsistencyLevel: 'eventual' });
      expect(result.items.map((p) => p.id)).toEqual(['u1', 'u2']);
      expect(result.hasMore).toBe(false);
      expect(result.totalCount).toBeUndefined();
    });

    it('pages forward with opaque @odata.nextLink tokens', async () => {
      const fake = makeFakeGraphRequest((path) =>
        path.includes('$skiptoken')
          ? { value: [createUser({ id: 'u3' })] }
          : {
              value: [createUser({ id: 'u1' }), createUser({ id: 'u2' })],
              '@odata.nextLink': usersPageLink,
            },
      );
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const first = await provider.getPeople();
      expect(first.hasMore).toBe(true);
      expect(first.nextPageToken).toBe(usersPageLink);

      const second = await provider.getPeople({ pageToken: usersPageLink });
      expect(second.items.map((p) => p.id)).toEqual(['u3']);
      expect(second.hasMore).toBe(false);
      // The continuation is replayed verbatim from the validated path.
      expect(fake.requests[1].path).toBe('/users?$skiptoken=abc');
    });

    it('maps @odata.count to totalCount when present', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'u1' })],
        '@odata.count': 42,
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPeople()).resolves.toMatchObject({
        items: [expect.objectContaining({ id: 'u1' })],
        totalCount: 42,
      });
    });

    it('resolves an empty page when the directory has no entries', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.getPeople()).resolves.toEqual({
        items: [],
        hasMore: false,
      });
    });

    it('keeps partial profiles with display identity and skips identity-less entries', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [
          createUser({ id: 'u1', displayName: undefined, mail: 'u1@contoso.com', userPrincipalName: undefined }),
          { id: 'u2' }, // no display identity: skipped
          null,
        ],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.getPeople();
      expect(result.items.map((p) => p.id)).toEqual(['u1']);
    });

    it('rejects invalid continuation tokens without issuing requests', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      // Untrusted host.
      await expect(
        provider.getPeople({
          pageToken: 'https://evil.example.com/v1.0/users',
        }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
      // Relative token.
      await expect(
        provider.getPeople({ pageToken: '/users?$skiptoken=x' }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
      expect(fake.requests).toHaveLength(0);
    });

    it('rejects directReports tokens replayed into the directory listing', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      // Token issued for getDirectReports must not page the directory.
      await expect(
        provider.getPeople({
          pageToken:
            'https://graph.microsoft.com/v1.0/users/u1/directReports?$skiptoken=x',
        }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.badRequest });
      expect(fake.requests).toHaveLength(0);
    });

    it('sends a validated $orderby clause with the asc default', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ sort: { column: 'displayName' } });

      const { params, collection } = parseQueryParams(fake.requests[0].path);
      expect(collection).toBe('/users');
      expect(params.get('$orderby')).toBe('displayName asc');
      expect(params.get('$count')).toBe('true');
      expect(fake.requests[0].headers).toMatchObject({ ConsistencyLevel: 'eventual' });
      // Graph documents query parameter values percent-encoded (the space
      // must ship as %20, not a raw ' ').
      expect(fake.requests[0].path).toContain('$orderby=displayName%20asc');
    });

    it('supports descending direction and userPrincipalName sorting', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ sort: { column: 'userPrincipalName', direction: 'descending' } });
      expect(parseQueryParams(fake.requests[0].path).params.get('$orderby')).toBe(
        'userPrincipalName desc',
      );

      await provider.getPeople({ sort: { column: 'displayName', direction: 'ascending' } });
      expect(parseQueryParams(fake.requests[1].path).params.get('$orderby')).toBe(
        'displayName asc',
      );
    });

    it('combines filter and sort on the first page with $count and eventual consistency', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ filter: 'Ana', sort: { column: 'displayName' }, pageSize: 5 });

      const { params } = parseQueryParams(fake.requests[0].path);
      expect(params.get('$filter')).toContain('Ana');
      expect(params.get('$orderby')).toBe('displayName asc');
      expect(params.get('$top')).toBe('5');
      expect(params.get('$count')).toBe('true');
      expect(fake.requests[0].headers).toMatchObject({ ConsistencyLevel: 'eventual' });
    });

    it('rejects unsupported sort columns with a typed badRequest without requesting', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      // mail/id exist in the contracts-level sortable list but not in the
      // Graph directory allow-list; arbitrary expressions must be rejected.
      for (const column of ['mail', 'id', "displayName' or 1 eq 1"]) {
        const error = await provider
          .getPeople({ sort: { column } })
          .catch((e: unknown) => e);
        expect(isPeopleServiceError(error)).toBe(true);
        expect((error as PeopleServiceError).code).toBe(PeopleServiceErrorCode.badRequest);
      }
      expect(fake.requests).toHaveLength(0);
    });

    it('rejects unsupported sort directions with a typed badRequest', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const error = await provider
        .getPeople({ sort: { column: 'displayName', direction: 'sideways' as 'ascending' } })
        .catch((e: unknown) => e);
      expect(isPeopleServiceError(error)).toBe(true);
      expect((error as PeopleServiceError).code).toBe(PeopleServiceErrorCode.badRequest);
      expect(fake.requests).toHaveLength(0);
    });

    it('keeps sort on the first page only; continuations replay the Graph token verbatim', async () => {
      // Graph embeds $orderby in the issued nextLink; continuation pages
      // must reuse the token without re-appending sort parameters.
      const nextPage = { value: [createUser({ id: 'u2' })], '@odata.nextLink': undefined };
      const nextLink =
        'https://graph.microsoft.com/v1.0/users?$orderby=displayName%20asc&$skiptoken=xyz';
      let first = true;
      const fake = makeFakeGraphRequest(() => {
        if (first) {
          first = false;
          return { value: [createUser({ id: 'u1' })], '@odata.nextLink': nextLink };
        }
        return nextPage;
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const page = await provider.getPeople({ sort: { column: 'displayName' } });
      expect(parseQueryParams(fake.requests[0].path).params.get('$orderby')).toBe(
        'displayName asc',
      );
      expect(page.hasMore).toBe(true);
      expect(page.nextPageToken).toBe(nextLink);

      // Continuation: no query rebuilding — the token is replayed verbatim.
      const second = await provider.getPeople({
        pageToken: nextLink,
        sort: { column: 'userPrincipalName', direction: 'descending' },
      });
      expect(fake.requests[1].path).toBe('/users?$orderby=displayName%20asc&$skiptoken=xyz');
      expect(second.items.map((p) => p.id)).toEqual(['u2']);
      expect(second.hasMore).toBe(false);
    });

    it('compiles free-text filters into an escaped single-encoded $filter', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ filter: 'Ana' });
      const { params } = parseQueryParams(fake.requests[0].path);
      const filter = params.get('$filter') ?? '';

      // Graph-specific allow-listed builder output (graphUserFilter):
      // property-scoped clauses over confirmed filterable user properties.
      expect(filter).toContain("startswith(displayName,'Ana')");
      expect(filter).toContain("endswith(mail,'Ana')");
      // Single percent-encoding: `encodeURIComponent` emits %2C/%20 for
      // commas/spaces; a raw space or separator never reaches the wire.
      expect(fake.requests[0].path).not.toContain(' ');
      expect(fake.requests[0].path).toContain('%2C');
      expect(fake.requests[0].path).toContain('%20');
      expect(params.get('$count')).toBe('true');
      expect(fake.requests[0].headers).toMatchObject({
        ConsistencyLevel: 'eventual',
      });
    });

    it('escapes quotes in filter terms so OData can never be injected', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      // Even an explicit OData expression is treated as free text.
      await provider.getPeople({ filter: "department eq 'IT' or 1 eq 1" });
      const { params } = parseQueryParams(fake.requests[0].path);
      const filter = params.get('$filter') ?? '';

      const decoded = decodeURIComponent(filter);
      expect(decoded).not.toBe("department eq 'IT' or 1 eq 1");
      // Apostrophes are OData-doubled inside the compiled literals, so the
      // whole expression survives only as an escaped string value.
      expect(decoded).toContain("department eq 'department eq ''IT'' or 1 eq 1'");
    });

    it('never sends Graph-unsupported filter properties in $filter (A.3.6a)', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ filter: 'Ana' });
      await provider.getPeople({ filter: 'IT department usage' });

      for (const request of fake.requests) {
        const filter = parseQueryParams(request.path).params.get('$filter') ?? '';
        for (const unsupported of GRAPH_FILTER_UNSUPPORTED_PROPERTIES) {
          expect(filter).not.toContain(unsupported);
        }
        // No value-variant inflation: one clause per (operator, property)
        // pair at most (the contracts-level builder emitted several value
        // variants per property).
        const pairs = Array.from(filter.matchAll(/(?:(startswith|endswith)\((\w+),|(\w+) eq ')/g)).map(
          (match) => `${match[1] ?? 'eq'}:${match[2] ?? match[3]}`,
        );
        expect(pairs.length).toBeGreaterThan(0);
        expect(new Set(pairs).size).toBe(pairs.length);
      }
    });

    it('treats empty and whitespace filters as unfiltered listing', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.getPeople({ filter: '' });
      await provider.getPeople({ filter: '   ' });
      await provider.getPeople({});

      const paths = fake.requests.map((r) => parseQueryParams(r.path));
      for (const { params } of paths) {
        expect(params.get('$filter')).toBeNull();
        expect([...params.keys()].sort()).toEqual(['$count', '$select']);
      }
    });

    it('keeps filter + pageSize on the first page only; continuations use the Graph token', async () => {
      // The Graph-issued nextLink embeds the filter itself; the provider
      // must not re-escape or re-append it on the continuation page.
      const firstPage = `$filter=${encodeURIComponent("startswith(mail,'Ana')")}`;
      const nextLink = `https://graph.microsoft.com/v1.0/users?${firstPage}&$skiptoken=abc%3D%3D`;
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'u1' })],
        '@odata.nextLink': nextLink,
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const page = await provider.getPeople({ filter: 'Ana', pageSize: 10 });
      const firstParams = parseQueryParams(fake.requests[0].path).params;
      expect(firstParams.get('$top')).toBe('10');
      expect(page.hasMore).toBe(true);

      await provider.getPeople({ pageToken: nextLink });
      const continuationPath = fake.requests[1].path;
      // Token replayed verbatim through the trusted-path validator.
      expect(continuationPath).toContain('/users?');
      expect(continuationPath).not.toContain('%2524filter'); // no re-encoding
      expect(decodeURIComponent(continuationPath)).toContain("startswith(mail,'Ana')");
    });

    it('propagates Graph failures from filtered queries as typed errors', async () => {
      const denied = makeFakeGraphRequest(() => {
        throw graphError(400, 'BadRequest');
      });
      const deniedError = await createGraphPeopleProvider({ graphRequest: denied })
        .getPeople({ filter: 'Ana' })
        .catch((e: unknown) => e);
      expect(isPeopleServiceError(deniedError)).toBe(true);
      expect((deniedError as PeopleServiceError).code).toBe(PeopleServiceErrorCode.badRequest);

      const throttled = makeFakeGraphRequest(() => {
        throw graphError(429, 'ThrottledException');
      });
      await expect(
        createGraphPeopleProvider({ graphRequest: throttled }).getPeople({ filter: 'Ana' }),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.throttled });
    });

    it('maps Graph failures to typed errors (permission and throttling)', async () => {
      const denied = makeFakeGraphRequest(() => {
        throw graphError(403, 'Authorization_RequestDenied');
      });
      await expect(
        createGraphPeopleProvider({ graphRequest: denied }).getPeople(),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.permissionDenied });

      const throttled = makeFakeGraphRequest(() => {
        throw graphError(429, 'ThrottledException');
      });
      const provider = createGraphPeopleProvider({ graphRequest: throttled });
      await expect(provider.getPeople()).rejects.toMatchObject({
        code: PeopleServiceErrorCode.throttled,
      });
      expect(throttled.requests).toHaveLength(1); // no auto-retry
    });
  });

  describe('searchPeople', () => {
    /** Parses the request path into collection + decoded query params. */
    function parseRequest(path: string) {
      const mark = path.indexOf('?');
      const collection = mark === -1 ? path : path.slice(0, mark);
      const params = new URLSearchParams(mark === -1 ? '' : path.slice(mark + 1));
      return { collection, params };
    }

    it('builds a valid property-scoped v1.0 search with exactly four parameters', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'u1', displayName: 'Ana' })],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.searchPeople('ana', 10);
      expect(fake.requests).toHaveLength(1);
      const { path, headers } = fake.requests[0];
      const { collection, params } = parseRequest(path);

      expect(collection).toBe('/users');
      // Exactly the allowed parameters — no duplicates, none unexpected.
      expect([...params.keys()].sort()).toEqual(['$count', '$search', '$select', '$top']);
      expect(params.get('$search')).toBe('"displayName:ana" OR "mail:ana"');
      expect(params.get('$select')).toBe(buildSelectClause('base', true));
      expect(params.get('$top')).toBe('10');
      expect(params.get('$count')).toBe('true');
      expect(headers).toMatchObject({
        ConsistencyLevel: 'eventual',
        Prefer: 'legacySearch=false',
      });
      expect(result.map((p) => p.id)).toEqual(['u1']);
    });

    it('defaults the result limit when top is omitted', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.searchPeople('ana');
      const { params } = parseRequest(fake.requests[0].path);
      expect(params.get('$top')).toBe('25');
      expect(params.get('$count')).toBe('true');
    });

    it('clamps invalid and oversized tops into Graph acceptable range', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.searchPeople('ana', 0);
      expect(parseRequest(fake.requests[0].path).params.get('$top')).toBe('1');
      await provider.searchPeople('ana', 5000);
      expect(parseRequest(fake.requests[1].path).params.get('$top')).toBe('999');
      await provider.searchPeople('ana', 2.9);
      expect(parseRequest(fake.requests[2].path).params.get('$top')).toBe('2');
    });

    it('treats empty and whitespace-only terms as "no search" without requests', async () => {
      const fake = makeFakeGraphRequest(() => {
        throw new Error('must not be called');
      });
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.searchPeople('')).resolves.toEqual([]);
      await expect(provider.searchPeople('   ')).resolves.toEqual([]);
      await expect(provider.searchPeople(undefined as unknown as string)).resolves.toEqual([]);
      expect(fake.requests).toHaveLength(0);
    });

    it('encodes special characters safely without double-encoding (round-trips exactly)', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const terms = [
        'ana" or mail eq "x', // quote injection attempt
        'back\\slash', // backslash literal
        "o'brien", // apostrophe must survive verbatim
        'a&b#c%d?e=f', // query-structure characters
        'José Ñandu 中文', // Unicode
      ];
      for (const term of terms) {
        await provider.searchPeople(term);
      }

      for (const [index, term] of terms.entries()) {
        const { params } = parseRequest(fake.requests[index].path);
        // URLSearchParams decodes percent-encoding: the decoded value must
        // be exactly the escaped expression, with no double-decoding left.
        const escapedTerm = term
          .replace(/\\/g, '\\\\')
          .replace(/"/g, '\\"');
        expect(params.get('$search')).toBe(
          `"displayName:${escapedTerm}" OR "mail:${escapedTerm}"`,
        );
      }

      // Apostrophes are NOT OData-doubled (search escaping is separate).
      const apostrophe = parseRequest(fake.requests[2].path).params.get('$search');
      expect(apostrophe).toContain("o'brien");
      expect(apostrophe).not.toContain("''");
      // A percent sign round-trips as a single %25 (no double-encoding).
      expect(fake.requests[3].path).toContain('%25');
      expect(fake.requests[3].path).not.toContain('%2525');
    });

    it('encodes ampersands as %26 exactly once and requests legacySearch=false', async () => {
      // Regression for Microsoft's documented workaround: percent-encoded
      // ampersands inside $search need `Prefer: legacySearch=false`, and
      // the raw `&` in the term must never split the query string.
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await provider.searchPeople('a&b', 5);

      const request = fake.requests[0];
      // The raw value appears percent-encoded, never as a raw parameter
      // separator injected from user input.
      expect(request.path).toContain('%26');
      expect(request.path).not.toContain('a&b');
      expect(request.headers).toMatchObject({
        ConsistencyLevel: 'eventual',
        Prefer: 'legacySearch=false',
      });
      // Exactly the search parameters — no phantom parameter from `&`.
      const { params } = parseRequest(request.path);
      expect([...params.keys()].sort()).toEqual(['$count', '$search', '$select', '$top']);
      expect(params.get('$search')).toBe('"displayName:a&b" OR "mail:a&b"');
    });

    it('reaches the real transport unchanged through GraphHttpRequest', async () => {
      // Requirement 6: validate against the production adapter, not just
      // the fake seam — the SDK `api(path)` call must receive exactly the
      // encoded path plus both search headers.
      const seen: string[] = [];
      const seenHeaders: Array<[string, string]> = [];
      const builder = {
        header(name: string, value: string) {
          seenHeaders.push([name, value]);
          return builder;
        },
        get: () => Promise.resolve({ value: [] }),
      };
      const context = {
        msGraphClientFactory: {
          getClient: () =>
            Promise.resolve({
              api: (path: string) => {
                seen.push(path);
                return builder;
              },
            }),
        },
      } as unknown as import('@microsoft/sp-component-base').BaseComponentContext;

      const provider = createGraphPeopleProvider({ context });
      await provider.searchPeople('ana "x" & b%c', 5);

      expect(seen).toHaveLength(1);
      const { collection, params } = parseRequest(seen[0]);
      expect(collection).toBe('/users');
      expect(params.get('$search')).toBe(
        '"displayName:ana \\"x\\" & b%c" OR "mail:ana \\"x\\" & b%c"',
      );
      expect(params.get('$count')).toBe('true');
      expect(seenHeaders).toContainEqual(['ConsistencyLevel', 'eventual']);
      expect(seenHeaders).toContainEqual(['Prefer', 'legacySearch=false']);
      // The ampersand in the term is singly percent-encoded on the wire.
      expect(seen[0]).toContain('%26');
      expect(seen[0]).not.toContain('%2526');
    });

    it('resolves an empty array when nothing matched', async () => {
      const fake = makeFakeGraphRequest(() => ({ value: [] }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      await expect(provider.searchPeople('nobody')).resolves.toEqual([]);
    });

    it('drops entries without a display identity from results', async () => {
      const fake = makeFakeGraphRequest(() => ({
        value: [createUser({ id: 'u1' }), { id: 'u2' }, null],
      }));
      const provider = createGraphPeopleProvider({ graphRequest: fake });

      const result = await provider.searchPeople('test');
      expect(result.map((p) => p.id)).toEqual(['u1']);
    });

    it('maps Graph failures to typed errors (permission and throttling)', async () => {
      const denied = makeFakeGraphRequest(() => {
        throw graphError(403, 'Authorization_RequestDenied');
      });
      await expect(
        createGraphPeopleProvider({ graphRequest: denied }).searchPeople('ana'),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.permissionDenied });

      const throttled = makeFakeGraphRequest(() => {
        throw graphError(429, 'ThrottledException');
      });
      await expect(
        createGraphPeopleProvider({ graphRequest: throttled }).searchPeople('ana'),
      ).rejects.toMatchObject({ code: PeopleServiceErrorCode.throttled });
    });

    it('is assignable to the directory control provider contract', async () => {
      // Compile-time: the provider now declares IPeopleDirectoryProvider.
      const dirCheck: import('../IPeopleDirectoryProvider').IPeopleDirectoryProvider =
        createGraphPeopleProvider({ graphRequest: makeFakeGraphRequest(() => ({ value: [] })) });
      expect(typeof dirCheck.searchPeople).toBe('function');
      expect(typeof dirCheck.getPeople).toBe('function');
      expect(typeof dirCheck.getPeers).toBe('function');
    });
  });

  describe('construction', () => {
    it('throws a typed context-unavailable error without context or override', () => {
      // Every option is optional, so a bare `{}` is a valid — and invalid —
      // configuration: no graphRequest means the real adapter is required.
      expect(() => createGraphPeopleProvider({})).toThrowError(
        expect.objectContaining({
          code: PeopleServiceErrorCode.contextUnavailable,
        }),
      );
    });
  });
});