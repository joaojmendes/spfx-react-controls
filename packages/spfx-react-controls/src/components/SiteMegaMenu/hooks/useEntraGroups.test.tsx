// @vitest-environment happy-dom
// Source-parity regression tests for the narrow port of the legacy
// @spteck/m365-hooks useEntraGroups hook (m365-hooks repository, file
// inspected locally). The mocked Graph client verifies the exact OData
// query shape, result bound, stale-response guard and membership batching
// of the legacy implementation.
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEntraGroups } from './useEntraGroups';
import type { IEntraGroupsContext } from '../models/IEntraGroupsContext';
import type { IUseEntraGroups } from '../models/IUseEntraGroups';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface IGraphRequestCalls {
  path: string;
  filter?: string;
  select?: string;
  top?: number;
  body?: object;
}

const createGraphContext = (
  responder: (calls: IGraphRequestCalls[], callIndex: number) => unknown,
): { context: IEntraGroupsContext; calls: IGraphRequestCalls[] } => {
  const calls: IGraphRequestCalls[] = [];
  const context: IEntraGroupsContext = {
    msGraphClientFactory: {
      getClient: vi.fn(async () => ({
        api: (path: string) => {
          const call: IGraphRequestCalls = { path };
          const request = {
            filter: (filter: string) => { call.filter = filter; return request; },
            select: (select: string) => { call.select = select; return request; },
            top: (top: number) => { call.top = top; return request; },
            get: async () => {
              calls.push(call);
              return responder(calls, calls.length - 1);
            },
            post: async (body: object) => {
              call.body = body;
              calls.push(call);
              return responder(calls, calls.length - 1);
            },
          };
          return request;
        },
      })),
    },
  };
  return { context, calls };
};

interface IProbeProps {
  context: IEntraGroupsContext | undefined;
  onState: (state: IUseEntraGroups) => void;
}

const Probe: React.FC<IProbeProps> = ({ context, onState }) => {
  onState(useEntraGroups(context));
  return null;
};

describe('useEntraGroups', () => {
  let container: HTMLDivElement;
  let root: Root;
  let latest: IUseEntraGroups;

  const captureState = (state: IUseEntraGroups): void => {
    latest = state;
  };

  const rerender = async (context: IEntraGroupsContext | undefined): Promise<void> => {
    await React.act(async () => {
      root.render(<Probe context={context} onState={captureState} />);
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await React.act(async () => root.unmount());
    container.remove();
  });

  it('clears results without issuing a request for an empty query', async () => {
    const { context, calls } = createGraphContext(() => ({ value: [] }));
    await rerender(context);

    const result = await React.act(async () => latest.searchGroups('   '));

    expect(result).toEqual([]);
    expect(calls).toHaveLength(0);
  });

  it('resolves a GUID query as an exact group without a request', async () => {
    const { context, calls } = createGraphContext(() => ({ value: [] }));
    await rerender(context);

    const groupId = '11111111-2222-3333-4444-555555555555';
    const result = await React.act(async () => latest.searchGroups(` ${groupId} `));

    expect(result).toEqual([{ id: groupId, displayName: groupId }]);
    expect(latest.groups).toEqual([{ id: groupId, displayName: groupId }]);
    expect(calls).toHaveLength(0);
  });

  it('surfaces a typed error when a text search runs without context', async () => {
    await rerender(undefined);

    const result = await React.act(async () => latest.searchGroups('Contoso'));

    expect(result).toEqual([]);
    expect(latest.error?.message).toContain('Microsoft 365 context is required');
  });

  it('searches groups with the legacy bounded, escaped OData query', async () => {
    const { context, calls } = createGraphContext(() => ({
      value: [
        { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', displayName: 'Contoso Team' },
        { id: 'not-a-guid', displayName: 'Ignored' },
        { id: '', displayName: 'Ignored' },
      ],
    }));
    await rerender(context);

    const result = await React.act(async () => latest.searchGroups("O'Brien"));

    expect(result).toEqual([
      { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', displayName: 'Contoso Team' },
    ]);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      path: '/groups',
      filter: "startsWith(displayName,'O''Brien')",
      select: 'id,displayName',
      top: 10,
    });
  });

  it('rejects stale search responses when a newer query wins', async () => {
    let resolveFirst: ((value: unknown) => void) | undefined;
    const { context } = createGraphContext((_calls, callIndex) => {
      if (callIndex === 0) {
        return new Promise((resolve) => { resolveFirst = resolve; });
      }
      return {
        value: [
          { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', displayName: 'Second' },
        ],
      };
    });
    await rerender(context);

    const firstPromise = latest.searchGroups('First');
    // Let the first request reach the Graph client before starting the second.
    await React.act(async () => Promise.resolve());
    const secondResult = await React.act(async () => latest.searchGroups('Second'));

    expect(secondResult).toEqual([
      { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', displayName: 'Second' },
    ]);

    await React.act(async () => {
      resolveFirst?.({
        value: [
          { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', displayName: 'First' },
        ],
      });
      await firstPromise;
    });

    // The stale first response must not overwrite the newer result.
    expect(latest.groups).toEqual([
      { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', displayName: 'Second' },
    ]);
  });

  it('checks current-user membership in sequential batches of 20 with dedupe', async () => {
    const { context, calls } = createGraphContext((_, callIndex) => {
      const batch = (calls[callIndex]?.body as { groupIds: string[] } | undefined)?.groupIds ?? [];
      return { value: batch.filter((_, index) => index % 2 === 0) };
    });
    await rerender(context);

    const groupIds = Array.from(
      { length: 41 },
      (_, index) => `${String(index).padStart(8, '0')}-0000-0000-0000-000000000000`,
    );
    // Duplicated and padded id exercises the lower-case de-duplication.
    groupIds.push(`  ${groupIds[0].toUpperCase()}  `);

    const memberIds = await React.act(async () => latest.checkCurrentUserMembership(groupIds));

    expect(calls).toHaveLength(3);
    expect((calls[0].body as { groupIds: string[] }).groupIds).toHaveLength(20);
    expect((calls[1].body as { groupIds: string[] }).groupIds).toHaveLength(20);
    expect((calls[2].body as { groupIds: string[] }).groupIds).toHaveLength(1);
    expect(calls.every((call) => call.path === '/me/checkMemberGroups')).toBe(true);
    // The responder echoes every even-indexed id of each batch back; the
    // hook then de-duplicates in lower case, so the duplicated uppercase
    // entry for groupIds[0] collapses into a single result.
    expect(memberIds).toEqual(groupIds.filter((_, index) => index % 2 === 0 && index < 41));
  });

  it('skips the request entirely when every membership id normalizes away', async () => {
    const { context, calls } = createGraphContext(() => ({ value: [] }));
    await rerender(context);

    const memberIds = await React.act(async () => latest.checkCurrentUserMembership(['', '   ']));

    expect(memberIds).toEqual([]);
    expect(calls).toHaveLength(0);
  });

  it('throws a typed error when membership check runs without context', async () => {
    await rerender(undefined);

    await expect(latest.checkCurrentUserMembership(['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa']))
      .rejects.toThrow('Microsoft 365 context is required to check Entra group membership.');
  });
});