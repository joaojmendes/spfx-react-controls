// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { SPFxContext } from '../spfx/SPFxContext';
import { useGraphPeople } from './useGraphPeople';
import type { IUseGraphPeopleOptions } from './useGraphPeople';
import type { IGraphGetRequest, IGraphPeopleSource } from '../utils/graph/graphPeople';
import {
  PeopleServiceErrorCode,
  isPeopleServiceError,
} from '../people/PeopleServiceError';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

interface IRecordedCall {
  path: string;
  headers: Array<[string, string]>;
}

/** Factory for the recording stub of the structural Graph request builder. */
function makeFakeBuilder(calls: IRecordedCall[], result: unknown) {
  const clone = () => makeFakeBuilder(calls, result);
  return {
    select: () => clone(),
    expand: () => clone(),
    header(name: string, value: string) {
      calls[calls.length - 1].headers.push([name, value]);
      return clone();
    },
    get: () => Promise.resolve(result),
  };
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

/** Factory for the in-memory Graph request seam (records every request). */
function makeFakeGraphRequest(responder: (path: string) => unknown): IGraphGetRequest {
  const paths: string[] = [];
  return {
    get(path: string): Promise<unknown> {
      paths.push(path);
      const response = responder(path);
      return response instanceof Promise ? response : Promise.resolve(response);
    },
  };
}

/** Mounts `useGraphPeople` inside the SPFx context and captures the source. */
async function mountGraphPeople(
  options: IUseGraphPeopleOptions = {},
  context?: BaseComponentContext,
): Promise<() => IGraphPeopleSource> {
  let latest: IGraphPeopleSource | undefined;

  const Harness: React.FC = () => {
    const source = useGraphPeople(options);
    React.useEffect(() => {
      latest = source;
    }, [source]);
    return null;
  };

  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <SPFxContext.Provider value={context}>
        <Harness />
      </SPFxContext.Provider>,
    );
  });
  return () => {
    if (!latest) {
      throw new Error('useGraphPeople did not run');
    }
    return latest;
  };
}

describe('useGraphPeople', () => {
  it('acquires the Graph client via msGraphClientFactory.getClient("3") and issues requests', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return makeFakeBuilder(calls, { value: [] });
    });
    const getClient = vi.fn(() => Promise.resolve({ api }));
    const { context } = makeFakeContext(getClient);

    const current = await mountGraphPeople({}, context);
    await current().getPerson('u1');

    expect(getClient).toHaveBeenCalledTimes(1);
    expect(getClient).toHaveBeenCalledWith('3');
    expect(calls).toHaveLength(1);
    expect(calls[0].path).toContain('/users/u1');
  });

  it('reuses the cached client across operations', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return makeFakeBuilder(calls, { value: [] });
    });
    const getClient = vi.fn(() => Promise.resolve({ api }));
    const { context } = makeFakeContext(getClient);

    const current = await mountGraphPeople({}, context);
    await current().getPerson('u1');
    await current().getPerson('u2');
    await current().getPerson();

    expect(getClient).toHaveBeenCalledTimes(1); // acquired once, reused thrice
    expect(calls).toHaveLength(3);
  });

  it('recovers after an initial client acquisition failure', async () => {
    const calls: IRecordedCall[] = [];
    const api = vi.fn((path: string) => {
      calls.push({ path, headers: [] });
      return makeFakeBuilder(calls, { value: [] });
    });
    const getClient = vi
      .fn((_version: string): Promise<unknown> => Promise.resolve(null as unknown as { api: unknown }))
      .mockRejectedValueOnce(new Error('client factory down'))
      .mockResolvedValue({ api });
    const { context } = makeFakeContext(getClient);

    const current = await mountGraphPeople({}, context);
    await expect(current().getPerson()).rejects.toThrow('client factory down');
    await expect(current().getPerson()).resolves.toBeUndefined();

    expect(getClient).toHaveBeenCalledTimes(2); // retried after the failure
  });

  it('honors the graphRequest override without any SPFx context', async () => {
    const seen: string[] = [];
    const override: IGraphGetRequest = {
      get: (path: string) => {
        seen.push(path);
        return Promise.resolve({ value: [] });
      },
    };

    const current = await mountGraphPeople({ graphRequest: override });
    await current().getPeople();

    expect(seen).toHaveLength(1);
    expect(seen[0]).toContain('/users?');
  });

  it('prefers the override over a supplied context-backed client', async () => {
    const getClient = vi.fn(() => Promise.resolve({ api: vi.fn() }));
    const { context } = makeFakeContext(getClient);
    const override = makeFakeGraphRequest(() => ({ value: [] }));

    const current = await mountGraphPeople({ graphRequest: override }, context);
    await current().getPeople();

    expect(getClient).not.toHaveBeenCalled();
  });

  it('does not throw during render and rejects operations with typed contextUnavailable when no transport exists', async () => {
    // Contract behavior: automatic mode needs an SPFx context (SPFxControlsProvider)
    // or an explicit graphRequest; without either the hook itself stays renderable
    // and every operation rejects with the typed error.
    const current = await mountGraphPeople({});

    const error = await current().getPerson().catch((e: unknown) => e);
    expect(isPeopleServiceError(error)).toBe(true);
    expect((error as { code: string }).code).toBe(PeopleServiceErrorCode.contextUnavailable);
  });

  it('rejects with a typed contextUnavailable error when the context has no msGraphClientFactory', async () => {
    const current = await mountGraphPeople({}, {} as unknown as BaseComponentContext);

    const error = await current().getPeople().catch((e: unknown) => e);
    expect(isPeopleServiceError(error)).toBe(true);
    expect((error as { code: string }).code).toBe(PeopleServiceErrorCode.contextUnavailable);
  });

  it('reaches the real transport unchanged through the SPFx Graph client', async () => {
    // Production-seam regression: the SDK `api(path)` call must receive
    // exactly the encoded path plus both search headers — validated
    // against the hook's transport, not just the fake seam.
    const seen: string[] = [];
    const seenHeaders: Array<[string, string]> = [];
    const builder = {
      header(name: string, value: string) {
        seenHeaders.push([name, value]);
        return builder;
      },
      get: () => Promise.resolve({ value: [] }),
    };
    const { context } = makeFakeContext(() =>
      Promise.resolve({
        api: (path: string) => {
          seen.push(path);
          return builder;
        },
      }),
    );

    const current = await mountGraphPeople({}, context);
    await current().searchPeople('ana "x" & b%c', 5);

    expect(seen).toHaveLength(1);
    const mark = seen[0].indexOf('?');
    const params = new URLSearchParams(seen[0].slice(mark + 1));
    expect(seen[0].slice(0, mark)).toBe('/users');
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

  it('exposes every mandatory member of both provider contracts', async () => {
    const current = await mountGraphPeople({ graphRequest: makeFakeGraphRequest(() => ({ value: [] })) });
    const source = current();

    expect(typeof source.getPerson).toBe('function');
    expect(typeof source.getManager).toBe('function');
    expect(typeof source.getManagerChain).toBe('function');
    expect(typeof source.getDirectReports).toBe('function');
    expect(typeof source.getPeers).toBe('function');
    expect(typeof source.getPeople).toBe('function');
    expect(typeof source.searchPeople).toBe('function');
  });
});