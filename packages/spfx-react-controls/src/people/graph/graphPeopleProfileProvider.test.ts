// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { GraphPeopleProfileProvider } from './GraphPeopleProfileProvider';
import type { IGraphGetRequest } from './GraphRequest';
import { buildSelectClause, mapGraphUserToPerson } from './GraphPersonMapper';
import type { IGraphUserPayload } from './GraphPersonMapper';
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import {
  PeopleServiceError,
  PeopleServiceErrorCode,
  isPeopleServiceError,
} from '../PeopleServiceError';
import { PERSON_COLLECTION_FIELDS } from '../IPerson';

interface IRecordedRequest {
  path: string;
  headers?: Record<string, string>;
}

/** In-memory Graph stub recording every request and replaying fixtures. */
class FakeGraphRequest implements IGraphGetRequest {
  public readonly requests: IRecordedRequest[] = [];

  constructor(private readonly responder: (path: string) => unknown) {}

  get(path: string, headers?: Record<string, string>): Promise<unknown> {
    this.requests.push({ path, headers });
    const response = this.responder(path);
    return response instanceof Promise ? response : Promise.resolve(response);
  }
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

  it('passes through existing PeopleServiceErrors and keeps instanceof', () => {
    const original = new PeopleServiceError(PeopleServiceErrorCode.throttled, 'slow down');
    expect(toPeopleServiceError(original, 'getPerson')).toBe(original);
    expect(isPeopleServiceError(toPeopleServiceError(graphError(401, 'Unauthorized'), 'x'))).toBe(true);
  });
});

describe('GraphPeopleProfileProvider', () => {
  describe('getPerson', () => {
    it('requests /me with extended single-user select when no id is given', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'me-1', mail: 'me@contoso.com' }));
      const provider = new GraphPeopleProfileProvider({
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
      const fake = new FakeGraphRequest(() => createUser({ id: 'u2' }));
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await provider.getPerson('ana.costa@contoso.com');

      expect(fake.requests[0].path.startsWith('/users/ana.costa%40contoso.com?$select=')).toBe(true);
    });

    it('resolves undefined for unknown users (404 is an expected miss)', async () => {
      const fake = new FakeGraphRequest(() => {
        throw graphError(404, 'Request_ResourceNotFound', 'User not found');
      });
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await expect(provider.getPerson('ghost')).resolves.toBeUndefined();
    });

    it('wraps permission failures in PeopleServiceError', async () => {
      const fake = new FakeGraphRequest(() => {
        throw graphError(403, 'Forbidden');
      });
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await expect(provider.getPerson()).rejects.toMatchObject({
        code: PeopleServiceErrorCode.permissionDenied,
      });
      await expect(provider.getPerson()).rejects.toBeInstanceOf(PeopleServiceError);
    });

    it('wraps throttling with retryable=true', async () => {
      const fake = new FakeGraphRequest(() => {
        throw graphError(429, 'TooManyRequests');
      });
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      const error = await provider.getPerson().catch((e: unknown) => e);
      expect(error).toBeInstanceOf(PeopleServiceError);
      expect((error as PeopleServiceError).retryable).toBe(true);
    });
  });

  describe('getManager', () => {
    it('requests the manager navigation on /me', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'boss', displayName: 'Boss' }));
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      const manager = await provider.getManager();

      expect(manager?.displayName).toBe('Boss');
      expect(fake.requests[0].path).toMatch(/^\/me\/manager\?\$select=/);
    });

    it('uses collection-safe fields (no aboutMe/skills)', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'boss' }));
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await provider.getManager();

      const [request] = fake.requests;
      expect(request.path).not.toContain('aboutMe');
      expect(request.path).not.toContain('skills');
      // The remaining projection matches PERSON_COLLECTION_FIELDS exactly.
      expect(request.path).toContain(`$select=${PERSON_COLLECTION_FIELDS.join(',')}`);
    });

    it('requests the manager navigation on /users/{id}/manager', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'boss' }));
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await provider.getManager('u1');

      expect(fake.requests[0].path.startsWith('/users/u1/manager?')).toBe(true);
    });

    it('resolves undefined when the user has no manager', async () => {
      const fake = new FakeGraphRequest(() => {
        throw graphError(404, 'ResourceNotFound', 'Manager not found');
      });
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await expect(provider.getManager('ceo')).resolves.toBeUndefined();
    });
  });

  describe('getManagerChain', () => {
    it('orders the chain top-down (most senior first)', async () => {
      // Graph expand returns the immediate manager nested with his own manager.
      const fake = new FakeGraphRequest(() =>
        createUser({
          id: 'user',
          manager: createUser({
            id: 'vp',
            manager: createUser({ id: 'ceo' }),
          }),
        }),
      );
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      const chain = await provider.getManagerChain('user');

      expect(chain.map((p) => p.id)).toEqual(['ceo', 'vp']);
    });

    it('uses $expand=manager($levels=max) with collection-safe select and eventual consistency', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'user' }));
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await provider.getManagerChain('user');

      const [request] = fake.requests;
      expect(request.path).toContain('$expand=manager($levels=max;$select=');
      expect(request.path).toContain('$select=id');
      expect(request.path).not.toContain('aboutMe'); // collection-safe inside $expand
      expect(request.headers?.ConsistencyLevel).toBe('eventual');
    });

    it('resolves an empty chain for top-of-house users', async () => {
      const fake = new FakeGraphRequest(() => createUser({ id: 'ceo' })); // no manager
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await expect(provider.getManagerChain('ceo')).resolves.toEqual([]);
    });

    it('stops on cyclic expand payloads', async () => {
      const vp: IGraphUserPayload = createUser({ id: 'vp' });
      const user: IGraphUserPayload = createUser({ id: 'user', manager: vp });
      (vp as { manager?: unknown }).manager = user; // cycle
      const fake = new FakeGraphRequest(() => user);
      const provider = new GraphPeopleProfileProvider({ graphRequest: fake });

      await expect(provider.getManagerChain('user')).resolves.toHaveLength(1);
    });
  });

  describe('construction', () => {
    it('throws a typed context-unavailable error without context or override', () => {
      // Every option is optional, so a bare `{}` is a valid — and invalid —
      // configuration: no graphRequest means the real adapter is required.
      expect(() => new GraphPeopleProfileProvider({})).toThrowError(
        expect.objectContaining({
          code: PeopleServiceErrorCode.contextUnavailable,
        }),
      );
    });
  });
});