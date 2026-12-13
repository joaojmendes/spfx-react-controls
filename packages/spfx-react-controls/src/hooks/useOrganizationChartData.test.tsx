// @vitest-environment happy-dom
// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IPerson } from '../models/IPerson';
import type { IPeoplePage } from '../models/IPeoplePage';
import type { IOrganizationChartDataCallbacks } from '../models/IOrganizationChartDataCallbacks';
import type { IGraphRequestClient } from '../models/IGraphRequestClient';
import type { IGraphRequestBuilder } from '../models/IGraphRequestBuilder';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { isPeopleServiceError } from '../utils/peopleErrors';
import { useOrganizationChartData } from './useOrganizationChartData';
import type { IUseOrganizationChartDataReturn } from '../models/IUseOrganizationChartDataReturn';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function person(id: string, overrides: Partial<IPerson> = {}): IPerson {
  return {
    id,
    displayName: `Person ${id}`,
    userPrincipalName: `${id}@contoso.com`,
    ...overrides,
  };
}

/**
 * Mounts the hook in a harness whose latest result is always readable from
 * the returned holder (the hook object identity changes every render).
 */
function mountHook(
  props: Parameters<typeof useOrganizationChartData>[0],
): { current: IUseOrganizationChartDataReturn } {
  const holder: { current: IUseOrganizationChartDataReturn } = ({} as {
    current: IUseOrganizationChartDataReturn;
  });
  const Harness: React.FC = () => {
    holder.current = useOrganizationChartData(props);
    return null;
  };
  root = createRoot(document.body);
  React.act(() => {
    root?.render(React.createElement(Harness));
  });
  return holder;
}

function act(action: () => void | Promise<void>): Promise<void> {
  return React.act(async () => {
    await action();
  });
}

/** Stub Graph client whose responses are selected by path predicate. */
function createSpyClient(
  respond: (path: string) => unknown | Promise<unknown>,
): {
  client: IGraphRequestClient;
  requests: string[];
  headers: Record<string, Record<string, string>>;
} {
  const requests: string[] = [];
  const headers: Record<string, Record<string, string>> = {};
  const client: IGraphRequestClient = {
    api(path: string): IGraphRequestBuilder {
      let requestPath = path;
      const builder: IGraphRequestBuilder & { expand(value: string): IGraphRequestBuilder } = {
        select: () => builder,
        expand(value) {
          requestPath = `${path}?$expand=${value}`;
          return builder;
        },
        top: () => builder,
        count: () => builder,
        orderby: () => builder,
        filter: () => builder,
        search: () => builder,
        header(name: string, value: string) {
          headers[requestPath] = { ...(headers[requestPath] ?? {}), [name]: value };
          return builder;
        },
        async get() {
          requests.push(requestPath);
          return respond(requestPath);
        },
      };
      return builder;
    },
  };
  return { client, requests, headers };
}

function stubContext(client: IGraphRequestClient): BaseComponentContext {
  return {
    msGraphClientFactory: {
      getClient: async () => client,
    },
  } as unknown as BaseComponentContext;
}

// ── Custom mode ───────────────────────────────────────────────────────────

describe('useOrganizationChartData — custom mode', () => {
  it('loads person, manager and chain through the loadData callbacks', async () => {
    const loadPerson = vi.fn(async () => person('u1'));
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson,
      loadManager: vi.fn(async () => person('boss')),
      loadManagerChain: vi.fn(async () => [person('ceo')]),
      loadDirectReports: vi.fn(async () => ({ items: [], hasMore: false })),
      loadPeers: vi.fn(async () => ({ items: [], hasMore: false })),
    };
    const hook = mountHook({ loadData: callbacks });

    await act(() => hook.current.selectUser('u1'));

    expect(hook.current.person?.id).toBe('u1');
    expect(hook.current.manager?.id).toBe('boss');
    expect(hook.current.managers.map((m) => m.id)).toEqual(['ceo']);
    expect(loadPerson).toHaveBeenCalledWith('u1');
    expect(hook.current.isLoading).toBe(false);
  });

  it('refresh re-runs the last selected user', async () => {
    const loadPerson = vi.fn(async () => person('u1'));
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson,
      loadManager: async () => undefined,
      loadManagerChain: async () => [],
      loadDirectReports: async () => ({ items: [], hasMore: false }),
      loadPeers: async () => ({ items: [], hasMore: false }),
    };
    const hook = mountHook({ loadData: callbacks });

    await act(() => hook.current.selectUser('u9'));
    await act(() => hook.current.refresh());

    expect(loadPerson).toHaveBeenCalledTimes(2);
    expect(loadPerson).toHaveBeenLastCalledWith('u9');
  });

  it('surfaces callback rejections as typed people-service errors', async () => {
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson: vi.fn(async () => {
        throw new Error('host failed');
      }),
      loadManager: async () => undefined,
      loadManagerChain: async () => [],
      loadDirectReports: async () => ({ items: [], hasMore: false }),
      loadPeers: async () => ({ items: [], hasMore: false }),
    };
    const hook = mountHook({ loadData: callbacks });

    await act(() => hook.current.selectUser());

    expect(isPeopleServiceError(hook.current.error)).toBe(true);
    expect(hook.current.person).toBeUndefined();
    expect(hook.current.isLoading).toBe(false);
  });

  it('loadMoreDirectReports delegates with the selected subject and page token', async () => {
    const loadDirectReports = vi.fn(
      async (
        _userId: string | undefined,
        page?: { pageToken?: string },
      ): Promise<IPeoplePage<IPerson>> => ({
        items: [person('r1')],
        hasMore: Boolean(page?.pageToken),
        nextPageToken: page?.pageToken ? undefined : 'token-2',
      }),
    );
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson: async () => person('u1'),
      loadManager: async () => undefined,
      loadManagerChain: async () => [],
      loadDirectReports,
      loadPeers: async () => ({ items: [], hasMore: false }),
    };
    const hook = mountHook({ loadData: callbacks });

    await act(() => hook.current.selectUser('u1'));

    let first: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      first = await hook.current.loadMoreDirectReports();
    });
    expect(loadDirectReports).toHaveBeenLastCalledWith('u1', undefined);
    expect(first?.items.map((p) => p.id)).toEqual(['r1']);

    await act(async () => {
      await hook.current.loadMoreDirectReports('u1', first?.nextPageToken);
    });
    expect(loadDirectReports).toHaveBeenLastCalledWith('u1', { pageToken: 'token-2' });
  });
});

// ── Static mode ───────────────────────────────────────────────────────────

describe('useOrganizationChartData — static mode', () => {
  const org: IPerson[] = [
    person('ceo'),
    person('vp', { managerId: 'ceo' }),
    person('mgr', { managerId: 'vp' }),
    person('dev1', { managerId: 'mgr' }),
    person('dev2', { managerId: 'mgr' }),
  ];

  it('defaults the focus to the first person', async () => {
    const hook = mountHook({ people: org });

    await act(() => hook.current.selectUser());

    expect(hook.current.person?.id).toBe('ceo');
    expect(hook.current.manager).toBeUndefined();
    expect(hook.current.managers).toEqual([]);
  });

  it('derives manager and chain most-senior-first', async () => {
    const hook = mountHook({ people: org });

    await act(() => hook.current.selectUser('mgr'));

    expect(hook.current.manager?.id).toBe('vp');
    expect(hook.current.managers.map((m) => m.id)).toEqual(['ceo', 'vp']);
  });

  it('terminates a cyclic manager chain', async () => {
    const cyclic: IPerson[] = [
      person('a', { managerId: 'b' }),
      person('b', { managerId: 'a' }),
    ];
    const hook = mountHook({ people: cyclic });

    await act(() => hook.current.selectUser('a'));

    expect(hook.current.person?.id).toBe('a');
    expect(hook.current.manager?.id).toBe('b');
    expect(hook.current.managers.map((m) => m.id)).toEqual(['b']);
  });

  it('pages direct reports and peers in memory', async () => {
    const hook = mountHook({ people: org });

    await act(() => hook.current.selectUser('mgr'));

    let reports: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      reports = await hook.current.loadMoreDirectReports('mgr');
    });
    expect(reports?.items.map((p) => p.id).sort()).toEqual(['dev1', 'dev2']);
    expect(reports?.hasMore).toBe(false);
    expect(reports?.totalCount).toBe(2);

    let devPeers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      devPeers = await hook.current.loadMorePeers('dev1');
    });
    expect(devPeers?.items.map((p) => p.id)).toEqual(['dev2']);

    // Top of house has no peers.
    let ceoPeers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      ceoPeers = await hook.current.loadMorePeers('ceo');
    });
    expect(ceoPeers?.items).toEqual([]);
  });

  it('startUserId overrides the default focus', async () => {
    const hook = mountHook({ people: org, startUserId: 'vp' });

    await act(() => hook.current.selectUser());

    expect(hook.current.person?.id).toBe('vp');
    expect(hook.current.manager?.id).toBe('ceo');
  });

  it('selecting an unknown id is a miss, not an error', async () => {
    const hook = mountHook({ people: org });

    await act(() => hook.current.selectUser('nobody'));

    expect(hook.current.person).toBeUndefined();
    expect(hook.current.error).toBeUndefined();
  });
});

// ── Automatic (Graph) mode ────────────────────────────────────────────────

describe('useOrganizationChartData — automatic mode', () => {
  const meProfile = { id: 'me-id', displayName: 'Me', jobTitle: 'Engineer' };
  const probeManager = { id: 'vp-id', displayName: 'VP', userPrincipalName: 'vp@contoso.com' };
  const expandedChain = {
    id: 'me-id',
    displayName: 'Me',
    manager: {
      id: 'vp-id',
      displayName: 'VP',
      manager: { id: 'ceo-id', displayName: 'CEO' },
    },
  };

  it('loads profile, manager probe and expanded chain from Graph', async () => {
    const { client, requests, headers } = createSpyClient((path) => {
      if (path.includes('$expand=manager')) return expandedChain;
      if (path.includes('/manager')) return probeManager;
      return meProfile;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    expect(hook.current.error).toBeUndefined();
    expect(hook.current.person?.id).toBe('me-id');
    expect(hook.current.manager?.id).toBe('vp-id');
    expect(hook.current.managers.map((m) => m.id)).toEqual(['ceo-id', 'vp-id']);
    // The expanded-chain read requires eventual consistency.
    const chainPath = requests.find((path) => path.includes('$expand=manager'));
    expect(chainPath).toBeDefined();
    expect(headers[chainPath as string]?.ConsistencyLevel).toBe('eventual');
  });

  it('treats a 404 manager probe as top of house, not an error', async () => {
    const notFound = Object.assign(new Error('not found'), {
      status: 404,
      body: { error: { code: 'Request_ResourceNotFound' } },
    });
    const { client } = createSpyClient((path) => {
      if (path.includes('$expand=manager')) return meProfile;
      if (path.includes('/manager')) throw notFound;
      return meProfile;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    expect(hook.current.error).toBeUndefined();
    expect(hook.current.person?.id).toBe('me-id');
    expect(hook.current.manager).toBeUndefined();
  });

  it('maps throttling failures to a typed retryable error', async () => {
    const throttled = Object.assign(new Error('slow down'), { status: 429 });
    const { client } = createSpyClient(() => {
      throw throttled;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    expect(hook.current.error?.code).toBe(PeopleServiceErrorCode.throttled);
    expect(hook.current.error?.retryable).toBe(true);
  });

  it('reports contextUnavailable when no context is provided', async () => {
    const hook = mountHook({});

    await act(() => hook.current.selectUser());

    expect(hook.current.error?.code).toBe(PeopleServiceErrorCode.contextUnavailable);
  });

  it('peers short-circuit to an empty page for an orgContact manager', async () => {
    const { client } = createSpyClient((path) => {
      if (path.includes('/manager') && !path.includes('$expand')) {
        return {
          '@odata.type': '#microsoft.graph.orgContact',
          id: 'oc-1',
          displayName: 'Org Contact',
        };
      }
      return meProfile;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());
    expect(hook.current.manager?.personKind).toBe('orgContact');

    let peers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      peers = await hook.current.loadMorePeers('me-id');
    });
    expect(peers?.items).toEqual([]);
    expect(peers?.hasMore).toBe(false);
  });

  it('peers exclude the subject from the manager direct reports', async () => {
    const { client } = createSpyClient((path) => {
      if (path.includes('/directReports')) {
        return {
          value: [
            { id: 'mgr-id', displayName: 'Manager' },
            { id: 'dev1', displayName: 'Dev One' },
            { id: 'dev2', displayName: 'Dev Two' },
          ],
          '@odata.count': 3,
        };
      }
      if (path.includes('/manager')) return probeManager;
      return meProfile;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser('mgr-id'));

    let peers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      peers = await hook.current.loadMorePeers('mgr-id');
    });
    expect(peers?.items.map((p) => p.id).sort()).toEqual(['dev1', 'dev2']);
    expect(peers?.totalCount).toBe(2);
  });

  it('pages direct reports through a validated continuation token', async () => {
    const nextLink =
      'https://graph.microsoft.com/v1.0/users/me-id/directReports?$skiptoken=abc';
    const { client } = createSpyClient((path) => {
      if (path.includes('$skiptoken')) {
        return {
          value: [
            {
              '@odata.type': '#microsoft.graph.orgContact',
              id: 'oc-2',
              displayName: 'Contact Two',
            },
          ],
        };
      }
      return {
        value: [
          { '@odata.type': '#microsoft.graph.user', id: 'r1', displayName: 'Report' },
        ],
        '@odata.nextLink': nextLink,
        '@odata.count': 2,
      };
    });
    const hook = mountHook({ context: stubContext(client) });

    let first: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      first = await hook.current.loadMoreDirectReports('me-id');
    });
    expect(first?.items.map((p) => p.id)).toEqual(['r1']);
    expect(first?.hasMore).toBe(true);
    expect(first?.totalCount).toBe(2);

    let second: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      second = await hook.current.loadMoreDirectReports('me-id', first?.nextPageToken);
    });
    // orgContact entries keep their kind through the shared mapper.
    expect(second?.items).toEqual([
      expect.objectContaining({ id: 'oc-2', personKind: 'orgContact' }),
    ]);
    expect(second?.hasMore).toBe(false);
  });

  it('maps the SharePoint photo URL and mail fallback onto every Graph person', async () => {
    const profileWithUpn = {
      id: 'me-id',
      displayName: 'Me',
      userPrincipalName: 'me@contoso.com',
    };
    const context = {
      ...stubContext(
        createSpyClient((path) => {
          if (path.includes('$expand=manager')) {
            return {
              id: 'me-id',
              userPrincipalName: 'me@contoso.com',
              manager: {
                id: 'vp-id',
                displayName: 'VP',
                userPrincipalName: 'vp@contoso.com',
              },
            };
          }
          if (path.includes('/manager')) {
            return {
              id: 'vp-id',
              displayName: 'VP',
              userPrincipalName: 'vp@contoso.com',
            };
          }
          if (path.includes('/directReports')) {
            return {
              value: [
                {
                  '@odata.type': '#microsoft.graph.user',
                  id: 'r1',
                  displayName: 'Report',
                  userPrincipalName: 'r1@contoso.com',
                },
              ],
            };
          }
          // Profile without a directory `mail` — Graph omits it for some users.
          return profileWithUpn;
        }).client,
      ),
      pageContext: { web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/team' } },
    } as unknown as BaseComponentContext;
    const hook = mountHook({ context });

    await act(() => hook.current.selectUser());
    let reports: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      reports = await hook.current.loadMoreDirectReports('me-id');
    });

    // Source-widget parity: profile-picture URL from the site URL + UPN
    // (the source's `size=L` `username` template, preserved verbatim), and
    // `mail` falling back to the UPN when the directory has none.
    const photo = (upn: string) =>
      `https://contoso.sharepoint.com/sites/team//_layouts/15/userphoto.aspx?size=L&username=${upn}`;
    expect(hook.current.person?.photoUrl).toBe(photo('me@contoso.com'));
    expect(hook.current.person?.mail).toBe('me@contoso.com');
    // The source reports the manager chain without per-manager counts;
    // enrichment applies the same way.
    expect(hook.current.manager?.photoUrl).toBe(photo('vp@contoso.com'));
    expect(hook.current.managers.map((m) => m.photoUrl)).toEqual([photo('vp@contoso.com')]);
    // Direct-report pages carry the same enrichment.
    expect(reports?.items.map((p) => p.photoUrl)).toEqual([photo('r1@contoso.com')]);
    expect(reports?.items.map((p) => p.mail)).toEqual(['r1@contoso.com']);
  });

  it('falls back from an empty-string mail to the UPN (source `mail || upn`)', async () => {
    const profileWithBlankMail = {
      id: 'me-id',
      displayName: 'Me',
      userPrincipalName: 'me@contoso.com',
      mail: '',
    };
    const { client } = createSpyClient(() => profileWithBlankMail);
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    // Migrated source behavior: `mail || userPrincipalName` — an
    // empty-string mail is falsy and falls back to the UPN.
    expect(hook.current.person?.mail).toBe('me@contoso.com');
  });

  it('enriches a chain member without a UPN with the source empty-username photo URL', async () => {
    const { client } = createSpyClient((path) => {
      if (path.includes('$expand=manager')) {
        return {
          id: 'me-id',
          displayName: 'Me',
          userPrincipalName: 'me@contoso.com',
          manager: { id: 'vp-id', displayName: 'VP' },
        };
      }
      if (path.includes('/manager')) return probeManager;
      return meProfile;
    });
    const context = {
      ...stubContext(client),
      pageContext: { web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/team' } },
    } as unknown as BaseComponentContext;
    const hook = mountHook({ context });

    await act(() => hook.current.selectUser());

    // The source builds photo URLs inside a per-person `try` block even
    // for payloads without a UPN — `username=` stays empty.
    expect(hook.current.managers[0]?.photoUrl).toBe(
      'https://contoso.sharepoint.com/sites/team//_layouts/15/userphoto.aspx?size=L&username=',
    );
  });

  it('honors startUserId as the default focus in automatic mode', async () => {
    const { client, requests } = createSpyClient((path) =>
      path.includes('$expand=manager')
        ? expandedChain
        : path.includes('/manager')
          ? probeManager
          : { id: 'vp-id', displayName: 'VP', userPrincipalName: 'vp@contoso.com' },
    );
    const hook = mountHook({ context: stubContext(client), startUserId: 'vp@contoso.com' });

    await act(() => hook.current.selectUser());

    expect(hook.current.person?.id).toBe('vp-id');
    // The profile read targets the startUserId, not `me`.
    expect(requests.some((path) => path.startsWith('/users/vp'))).toBe(true);
  });

  it('peers resolve through the currently selected person manager', async () => {
    const { client, requests } = createSpyClient((path) => {
      if (path.includes('/directReports')) {
        return {
          value: [
            { '@odata.type': '#microsoft.graph.user', id: 'vp-id', displayName: 'VP' },
            { '@odata.type': '#microsoft.graph.user', id: 'me-id', displayName: 'Me' },
          ],
          '@odata.count': 2,
        };
      }
      if (path.includes('/manager')) {
        return { id: 'vp-id', displayName: 'VP', userPrincipalName: 'vp@contoso.com' };
      }
      return { id: 'me-id', displayName: 'Me', userPrincipalName: 'me@contoso.com' };
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    // With an explicit userId, peers must resolve through *that person's*
    // manager (source `getUserPeers` composition).
    let peers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      peers = await hook.current.loadMorePeers('me-id');
    });
    expect(peers?.items.map((p) => p.id)).toEqual(['vp-id']);
    expect(peers?.totalCount).toBe(1);
    expect(requests.some((path) => path.includes('/users/vp-id/directReports'))).toBe(true);
  });

  it('falls back to /me peers when no explicit subject is known', async () => {
    const { client, requests } = createSpyClient((path) => {
      if (path.includes('/directReports')) {
        return {
          value: [{ '@odata.type': '#microsoft.graph.user', id: 'vp-id', displayName: 'VP' }],
          '@odata.count': 1,
        };
      }
      if (path.includes('/manager')) {
        return { id: 'vp-id', displayName: 'VP', userPrincipalName: 'vp@contoso.com' };
      }
      return meProfile;
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser());

    // Source parity: with no explicitly requested subject the peers call
    // targets `/me` (the source's `userId ?? /me` endpoints).
    let peers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      peers = await hook.current.loadMorePeers();
    });
    expect(peers?.items.map((p) => p.id)).toEqual(['vp-id']);
    expect(requests.some((path) => path.startsWith('/me/manager'))).toBe(true);
  });

  it('peers total comes from the collection count minus the subject', async () => {
    const { client } = createSpyClient((path) => {
      if (path.includes('/directReports')) {
        return {
          value: [
            { '@odata.type': '#microsoft.graph.user', id: 'r1', displayName: 'Report One' },
            { '@odata.type': '#microsoft.graph.user', id: 'r2', displayName: 'Report Two' },
          ],
          '@odata.count': 3,
        };
      }
      if (path.includes('/manager')) {
        return { id: 'mgr-id', displayName: 'Mgr', userPrincipalName: 'mgr@contoso.com' };
      }
      return { id: 'me-id', displayName: 'Me', userPrincipalName: 'me@contoso.com' };
    });
    const hook = mountHook({ context: stubContext(client) });

    await act(() => hook.current.selectUser('me-id'));

    // The subject is always a member of the manager's report collection,
    // so the total is the collection count minus one regardless of which
    // members appear on the current page.
    let peers: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      peers = await hook.current.loadMorePeers('me-id');
    });
    expect(peers?.totalCount).toBe(2);
  });

  it('rejects an untrusted continuation token without hitting the network', async () => {
    const { client, requests } = createSpyClient(() => meProfile);
    const hook = mountHook({ context: stubContext(client) });

    await act(async () => {
      const page = await hook.current.loadMoreDirectReports(
        'me-id',
        'https://evil.example.com/v1.0/users/me-id/directReports',
      );
      expect(page).toBeUndefined();
    });

    expect(hook.current.error?.code).toBe(PeopleServiceErrorCode.badRequest);
    expect(requests.some((path) => path.includes('evil.example.com'))).toBe(false);
  });
});

// ── Stale-response protection ─────────────────────────────────────────────

describe('useOrganizationChartData — stale responses', () => {
  it('ignores a superseded focal load', async () => {
    let resolveFirst: ((value: IPerson) => void) | undefined;
    const firstPending = new Promise<IPerson>((resolve) => {
      resolveFirst = resolve;
    });
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson: vi.fn((userId?: string) =>
        userId === 'slow' ? firstPending : Promise.resolve(person(userId ?? 'fast')),
      ),
      loadManager: async () => undefined,
      loadManagerChain: async () => [],
      loadDirectReports: async () => ({ items: [], hasMore: false }),
      loadPeers: async () => ({ items: [], hasMore: false }),
    };
    const hook = mountHook({ loadData: callbacks });

    await act(() => {
      void hook.current.selectUser('slow');
    });
    await act(() => hook.current.selectUser('fast'));
    expect(hook.current.person?.id).toBe('fast');

    // Resolve the stale request; its state must never commit.
    await act(async () => {
      resolveFirst?.(person('slow'));
      await Promise.resolve();
    });
    expect(hook.current.person?.id).toBe('fast');
  });
});

// ── Phase 2.1 regressions: stability and token validation ────────────────

describe('useOrganizationChartData — callback stability', () => {
  it('keeps operation identities stable across re-renders with unchanged props', async () => {
    const { client } = createSpyClient(() => ({
      value: [{ id: 'me-id', displayName: 'Me', userPrincipalName: 'me@contoso.com' }],
    }));
    const context = stubContext(client);

    const holder: { current: IUseOrganizationChartDataReturn } = ({} as {
      current: IUseOrganizationChartDataReturn;
    });
    const Harness: React.FC = () => {
      holder.current = useOrganizationChartData({ context });
      return null;
    };
    root = createRoot(document.body);
    React.act(() => {
      root?.render(React.createElement(Harness));
    });
    const first = holder.current;

    // Force a re-render with identical props.
    const rerender = () => {
      React.act(() => {
        root?.render(React.createElement(Harness));
      });
    };
    rerender();

    const second = holder.current;
    expect(second.selectUser).toBe(first.selectUser);
    expect(second.refresh).toBe(first.refresh);
    expect(second.loadMoreDirectReports).toBe(first.loadMoreDirectReports);
    expect(second.loadMorePeers).toBe(first.loadMorePeers);
  });
});

describe('useOrganizationChartData — continuation token validation', () => {
  it('rejects an untrusted direct-reports continuation token with a typed error', async () => {
    const { client, requests } = createSpyClient(() => ({ value: [] }));
    const hook = mountHook({ context: stubContext(client) });

    // The hook's miss contract: an invalid token resolves `undefined` and
    // commits the typed `badRequest` error — no Graph request is made.
    let result: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      result = await hook.current.loadMoreDirectReports(
        'me-id',
        'https://evil.example.com/v1.0/users/me-id/directReports?$skiptoken=x',
      );
    });
    expect(result).toBeUndefined();
    expect(hook.current.error).toMatchObject({
      name: 'PeopleServiceError',
      code: PeopleServiceErrorCode.badRequest,
    });
    expect(requests.some((path) => path.includes('evil.example.com'))).toBe(false);
  });

  it('rejects an untrusted peers continuation token with a typed error', async () => {
    const { client, requests } = createSpyClient((path) => {
      if (path.includes('$expand=manager')) {
        return { id: 'me-id', displayName: 'Me', manager: { id: 'vp-id' } };
      }
      if (path.includes('/manager')) {
        return { id: 'vp-id', displayName: 'VP' };
      }
      return { id: 'me-id', displayName: 'Me', userPrincipalName: 'me@contoso.com' };
    });
    const hook = mountHook({ context: stubContext(client) });

    // The hook's miss contract: an invalid token resolves `undefined` and
    // commits the typed `badRequest` error — no Graph request is made.
    let result: IPeoplePage<IPerson> | undefined;
    await act(async () => {
      result = await hook.current.loadMorePeers(
        'me-id',
        'https://evil.example.com/v1.0/users/vp-id/directReports?$skiptoken=x',
      );
    });
    expect(result).toBeUndefined();
    expect(hook.current.error).toMatchObject({
      name: 'PeopleServiceError',
      code: PeopleServiceErrorCode.badRequest,
    });
    expect(requests.some((path) => path.includes('evil.example.com'))).toBe(false);
  });
});
