// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { GraphHttpRequest, resolveGraphRequest } from './GraphRequest';
import type { IGraphGetRequest } from './GraphRequest';
import { PeopleServiceErrorCode, isPeopleServiceError } from '../PeopleServiceError';

interface IRecordedCall {
  path: string;
  headers: Array<[string, string]>;
}

/** Recording stub for the structural Graph request builder. */
class FakeBuilder {
  constructor(
    public readonly calls: IRecordedCall[],
    private readonly result: unknown,
  ) {}

  private clone(): FakeBuilder {
    return new FakeBuilder(this.calls, this.result);
  }

  select(): FakeBuilder {
    return this.clone();
  }

  expand(): FakeBuilder {
    return this.clone();
  }

  header(name: string, value: string): FakeBuilder {
    this.calls[this.calls.length - 1].headers.push([name, value]);
    return this.clone();
  }

  get(): Promise<unknown> {
    return Promise.resolve(this.result);
  }
}

/** Builds a fake SPFx context whose Graph client factory is fully observable. */
function makeFakeContext(
  getClient: (version: string) => Promise<unknown>,
): { context: BaseComponentContext; msGraphClientFactory: { getClient: (v: string) => Promise<unknown> } } {
  const msGraphClientFactory = { getClient };
  return {
    context: { msGraphClientFactory } as unknown as BaseComponentContext,
    msGraphClientFactory,
  };
}

describe('GraphHttpRequest', () => {
  it('acquires the Graph v3 client via msGraphClientFactory.getClient("3")', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return new FakeBuilder(calls, { ok: true });
    });
    const getClient = vi.fn(() => Promise.resolve({ api }));
    const { context } = makeFakeContext(getClient);

    const result = await new GraphHttpRequest(context).get('/me');

    expect(getClient).toHaveBeenCalledTimes(1);
    expect(getClient).toHaveBeenCalledWith('3');
    expect(api).toHaveBeenCalledWith('/me');
    expect(result).toEqual({ ok: true });
  });

  it('reuses the cached client across requests', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return new FakeBuilder(calls, null);
    });
    const getClient = vi.fn(() => Promise.resolve({ api }));
    const { context } = makeFakeContext(getClient);
    const request = new GraphHttpRequest(context);

    await request.get('/me');
    await request.get('/users/u1');
    await request.get('/me/manager');

    expect(getClient).toHaveBeenCalledTimes(1); // acquired once, reused thrice
    expect(calls.map((c) => c.path)).toEqual(['/me', '/users/u1', '/me/manager']);
  });

  it('forwards ConsistencyLevel and other headers to the request builder', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return new FakeBuilder(calls, null);
    });
    const { context } = makeFakeContext(() => Promise.resolve({ api }));

    await new GraphHttpRequest(context).get('/me', {
      ConsistencyLevel: 'eventual',
      'X-Trace': 'abc',
    });

    expect(calls[0].headers).toEqual([
      ['ConsistencyLevel', 'eventual'],
      ['X-Trace', 'abc'],
    ]);
  });

  it('recovers after an initial client acquisition failure', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return new FakeBuilder(calls, 'payload');
    });
    const getClient = vi
      .fn<Promise<unknown>, [string]>()
      .mockRejectedValueOnce(new Error('client factory down'))
      .mockResolvedValue({ api });
    const { context } = makeFakeContext(getClient);
    const request = new GraphHttpRequest(context);

    await expect(request.get('/me')).rejects.toThrow('client factory down');
    await expect(request.get('/me')).resolves.toBe('payload');

    expect(getClient).toHaveBeenCalledTimes(2); // retried after the failure
  });

  it('rejects when the context has no msGraphClientFactory', async () => {
    const request = new GraphHttpRequest({} as BaseComponentContext);
    await expect(request.get('/me')).rejects.toThrow(/msGraphClientFactory/);
  });
});

describe('resolveGraphRequest', () => {
  it('honors a graphRequest override without any SPFx context', () => {
    const fake: IGraphGetRequest = { get: () => Promise.resolve(null) };
    expect(resolveGraphRequest({ graphRequest: fake })).toBe(fake);
  });

  it('prefers the override over the context-backed adapter', () => {
    const fake: IGraphGetRequest = { get: () => Promise.resolve(null) };
    const { context } = makeFakeContext(() => Promise.resolve({ api: vi.fn() }));
    expect(resolveGraphRequest({ context, graphRequest: fake })).toBe(fake);
  });

  it('builds the real adapter from the context when no override exists', () => {
    const { context } = makeFakeContext(() => Promise.resolve({ api: vi.fn() }));
    expect(resolveGraphRequest({ context })).toBeInstanceOf(GraphHttpRequest);
  });

  it('throws a typed contextUnavailable PeopleServiceError when neither is supplied', () => {
    const error = (() => {
      try {
        resolveGraphRequest({});
      } catch (e) {
        return e;
      }
      return undefined;
    })();
    expect(isPeopleServiceError(error)).toBe(true);
    expect((error as { code: string }).code).toBe(PeopleServiceErrorCode.contextUnavailable);
  });
});