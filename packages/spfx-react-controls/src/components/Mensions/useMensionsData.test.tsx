// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GraphUser } from './IMensionsProps';
import {
  buildUsersRequest,
  useMensionsData,
  type IUseMensionsDataReturn,
} from './useMensionsData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function user(id: string, displayName = `User ${id}`): GraphUser {
  return { id, displayName, mail: `${id}@contoso.com` };
}

type FetchUsers = (query: string, top: number) => Promise<GraphUser[]>;

interface HarnessProps {
  fetchUsers: FetchUsers;
  onReady: (result: IUseMensionsDataReturn) => void;
  debounceMs?: number;
  maxSuggestions?: number;
  userFilter?: (candidate: GraphUser, query: string) => boolean;
}

const Harness: React.FC<HarnessProps> = ({ onReady, ...options }) => {
  const result = useMensionsData(options);
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(props: Omit<HarnessProps, 'onReady'>): Promise<{
  current: () => IUseMensionsDataReturn;
}> {
  let latest: IUseMensionsDataReturn | undefined;
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <Harness {...props} onReady={(value) => { latest = value; }} />
      </FluentProvider>,
    );
  });

  return {
    current: () => {
      if (!latest) throw new Error('Hook did not render');
      return latest;
    },
  };
}

/** Advances fake timers and flushes the resulting promise chain. */
async function flush(ms = 300): Promise<void> {
  await React.act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

describe('buildUsersRequest', () => {
  it('requests an alphabetical discovery page for an empty query', () => {
    const request = buildUsersRequest('', 10);
    expect(request).toContain('/users?');
    expect(request).toContain('$orderby=displayName');
    expect(request).toContain('$top=10');
    expect(request).not.toContain('$filter');
  });

  it('requests an alphabetical discovery page for a whitespace-only query', () => {
    expect(buildUsersRequest('   ', 5)).not.toContain('$filter');
  });

  it('builds startswith filters for a typed query', () => {
    const request = buildUsersRequest('ann', 10);
    expect(request).toContain("startswith(displayName,'ann')");
    expect(request).toContain("startswith(mail,'ann')");
    expect(request).toContain("startswith(userPrincipalName,'ann')");
    expect(request).toContain('$top=10');
  });

  it('escapes single quotes so the OData literal cannot be broken', () => {
    const request = buildUsersRequest("o'brien", 10);
    expect(request).toContain("startswith(displayName,'o''brien')");
    expect(request).not.toContain("'o'brien'");
  });
});

describe('useMensionsData', () => {
  it('does not fetch until a search is requested', async () => {
    const fetchUsers = vi.fn<FetchUsers>().mockResolvedValue([]);
    const harness = await mount({ fetchUsers });

    expect(fetchUsers).not.toHaveBeenCalled();
    expect(harness.current().isLoading).toBe(false);
    expect(harness.current().hasSearched).toBe(false);
  });

  it('debounces rapid searches into a single request', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi.fn<FetchUsers>().mockResolvedValue([user('1')]);
    const harness = await mount({ fetchUsers, debounceMs: 250 });

    await React.act(async () => {
      harness.current().search('a');
      harness.current().search('an');
      harness.current().search('ann');
    });

    expect(fetchUsers).not.toHaveBeenCalled();

    await flush(250);

    expect(fetchUsers).toHaveBeenCalledTimes(1);
    expect(fetchUsers).toHaveBeenCalledWith('ann', 10);
  });

  it('exposes the sorted results of the current query', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi
      .fn<FetchUsers>()
      .mockResolvedValue([user('2', 'Zoe'), user('1', 'Alice')]);
    const harness = await mount({ fetchUsers, debounceMs: 10 });

    await React.act(async () => harness.current().search('a'));
    await flush(10);

    expect(harness.current().suggestions.map((u) => u.displayName)).toEqual(['Alice', 'Zoe']);
    expect(harness.current().hasSearched).toBe(true);
    expect(harness.current().isLoading).toBe(false);
  });

  it('applies the consumer filter to the results', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi
      .fn<FetchUsers>()
      .mockResolvedValue([user('1', 'Alice'), user('2', 'Bob')]);
    const harness = await mount({
      fetchUsers,
      debounceMs: 10,
      userFilter: (candidate) => candidate.displayName.startsWith('A'),
    });

    await React.act(async () => harness.current().search('a'));
    await flush(10);

    expect(harness.current().suggestions.map((u) => u.id)).toEqual(['1']);
  });

  it('discards a stale response that resolves after a newer query', async () => {
    vi.useFakeTimers();
    let resolveFirst: ((users: GraphUser[]) => void) | undefined;
    const fetchUsers = vi.fn<FetchUsers>((query) => {
      if (query === 'old') {
        return new Promise<GraphUser[]>((resolve) => {
          resolveFirst = resolve;
        });
      }
      return Promise.resolve([user('new', 'Newest')]);
    });

    const harness = await mount({ fetchUsers, debounceMs: 10 });

    await React.act(async () => harness.current().search('old'));
    await flush(10);
    expect(harness.current().isLoading).toBe(true);

    await React.act(async () => harness.current().search('new'));
    await flush(10);

    expect(harness.current().suggestions.map((u) => u.id)).toEqual(['new']);

    // The superseded request resolves late and must be ignored.
    await React.act(async () => {
      resolveFirst?.([user('old', 'Stale')]);
    });

    expect(harness.current().suggestions.map((u) => u.id)).toEqual(['new']);
  });

  it('surfaces an error and recovers through retry', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi
      .fn<FetchUsers>()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce([user('1', 'Alice')]);

    const harness = await mount({ fetchUsers, debounceMs: 10 });

    await React.act(async () => harness.current().search('a'));
    await flush(10);

    expect(harness.current().error).toBeDefined();
    expect(harness.current().suggestions).toEqual([]);
    expect(harness.current().isLoading).toBe(false);

    await React.act(async () => harness.current().retry());
    await flush(10);

    expect(harness.current().error).toBeUndefined();
    expect(harness.current().suggestions.map((u) => u.id)).toEqual(['1']);
  });

  it('reuses cached results instead of re-requesting the same query', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi.fn<FetchUsers>().mockResolvedValue([user('1', 'Alice')]);
    const harness = await mount({ fetchUsers, debounceMs: 10 });

    await React.act(async () => harness.current().search('a'));
    await flush(10);
    expect(fetchUsers).toHaveBeenCalledTimes(1);

    await React.act(async () => harness.current().reset());
    expect(harness.current().suggestions).toEqual([]);

    await React.act(async () => harness.current().search('a'));
    await flush(10);

    expect(fetchUsers).toHaveBeenCalledTimes(1);
    expect(harness.current().suggestions.map((u) => u.id)).toEqual(['1']);
  });

  it('reset cancels a pending debounced search', async () => {
    vi.useFakeTimers();
    const fetchUsers = vi.fn<FetchUsers>().mockResolvedValue([user('1')]);
    const harness = await mount({ fetchUsers, debounceMs: 250 });

    await React.act(async () => harness.current().search('a'));
    await React.act(async () => harness.current().reset());
    await flush(250);

    expect(fetchUsers).not.toHaveBeenCalled();
  });

  it('does not update state after unmount', async () => {
    vi.useFakeTimers();
    let resolveFetch: ((users: GraphUser[]) => void) | undefined;
    const fetchUsers = vi.fn<FetchUsers>(
      () =>
        new Promise<GraphUser[]>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const harness = await mount({ fetchUsers, debounceMs: 10 });
    await React.act(async () => harness.current().search('a'));
    await flush(10);

    await React.act(async () => root?.unmount());
    root = undefined;

    await React.act(async () => {
      resolveFetch?.([user('1')]);
    });

    // No assertion needed beyond "did not throw"; React would warn on a
    // state update after unmount.
    expect(fetchUsers).toHaveBeenCalledTimes(1);
  });
});
