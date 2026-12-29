// @vitest-environment happy-dom

// Deterministic tests for the SM2B copy-first port of the source
// useWorkspaceMenuResourceAccess (sharepoint-mega-menu@95de470e). The source
// repository shipped no tests for this hook, so this suite is new: it pins
// the lazy top-level/branch resolution, the exact-object SharePoint probes,
// the sessionStorage allow/deny cache, fail-closed semantics and the
// stale-response guard, reusing the SM2A bounded settleGate pattern (no
// arbitrary delays, no increased timeouts).

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWorkspaceMenuResourceAccess } from './useWorkspaceMenuResourceAccess';
import type { IUseWorkspaceMenuResourceAccessResult } from '../models/IUseWorkspaceMenuResourceAccessResult';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import {
  createWorkspaceMenuResourceKey,
  deriveWorkspaceMenuResourceAccessFromHref,
} from '../utils/workspaceMenuResourceAccess';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
// PermissionKind bits used by the probes: ViewListItems(1) -> bit 0,
// Open(17) -> bit 16, ViewPages(18) -> bit 17.
const FULL_PERMISSIONS_LOW = 0x00ffffff;
const OPEN_AND_VIEW_PAGES_LOW = (1 << 16) | (1 << 17);
// Exact probe marker for the auto-resolved /Lists/Tasks list under the
// managed path of SITE_URL (GetListUsingPath includes the full path).
const LIST_PROBE_MARKER = "GetListUsingPath(decodedUrl='/sites/project/Lists/Tasks')";

let stubCounter = 0;

interface IStubResponse {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

const permissionsResponse = (low: number): IStubResponse => ({
  ok: true,
  status: 200,
  json: async () => ({
    EffectiveBasePermissions: { Low: low },
  }),
});

type ProbeBehavior =
  | { kind: 'allow' }
  | { kind: 'allow-site' }
  | { kind: 'deny' }
  | { kind: 'not-found' }
  | { kind: 'throw' }
  | { kind: 'hold' };

interface IResourceAccessStub {
  context: BaseComponentContext;
  loginName: string;
  get: ReturnType<typeof vi.fn>;
  getUrls: string[];
  holdProbes: () => void;
  releaseProbes: () => void;
  setProbeBehavior: (behavior: ProbeBehavior) => void;
}

interface IResourceAccessStubOptions {
  loginName?: string;
  probeBehavior?: ProbeBehavior;
  tenantId?: string;
}

const createStubContext = (options: IResourceAccessStubOptions = {}): IResourceAccessStub => {
  const {
    loginName = `user${++stubCounter}@contoso.com`,
    probeBehavior: initialBehavior = { kind: 'allow' },
    // SM2B: an explicit tenant isolates the sessionStorage cache scope in
    // transition tests that must NOT share cached results between scopes.
    tenantId = `tenant-${stubCounter}`,
  } = options;
  // SM2B: mutable so a test can switch a parked stub from hold to throw,
  // making an obsolete in-flight request fail only after its scope was
  // superseded (the behavior is read after the hold gate releases).
  let probeBehavior = initialBehavior;

  const getUrls: string[] = [];
  let resolveHold: (() => void) | undefined;
  let holdPromise: Promise<void> | undefined;
  const hold = (): void => {
    holdPromise = new Promise<void>((resolve) => {
      resolveHold = resolve;
    });
  };
  const release = (): void => resolveHold?.();

  const get = vi.fn(async (url: string): Promise<IStubResponse> => {
    getUrls.push(url);
    if (probeBehavior.kind === 'hold' && holdPromise) await holdPromise;
    if (probeBehavior.kind === 'throw') throw new Error('network unavailable');
    if (probeBehavior.kind === 'deny') {
      return { ok: false, status: 403, json: async () => ({ error: 'denied' }) };
    }
    if (probeBehavior.kind === 'not-found') {
      return { ok: false, status: 404, json: async () => ({ error: 'not found' }) };
    }
    if (probeBehavior.kind === 'allow-site') return permissionsResponse(OPEN_AND_VIEW_PAGES_LOW);
    return permissionsResponse(FULL_PERMISSIONS_LOW);
  });

  const context = {
    pageContext: {
      web: { absoluteUrl: SITE_URL },
      user: { loginName },
      legacyPageContext: { aadTenantId: tenantId },
    },
    spHttpClient: { get },
  } as unknown as BaseComponentContext;

  return {
    context,
    loginName,
    get,
    getUrls,
    holdProbes: hold,
    releaseProbes: release,
    setProbeBehavior: (behavior: ProbeBehavior): void => { probeBehavior = behavior; },
  };
};

interface IHarnessProps {
  context: BaseComponentContext | undefined;
  config: IWorkspaceMenuConfig;
}

let latestResult: IUseWorkspaceMenuResourceAccessResult | undefined;

const Harness: React.FC<IHarnessProps> = ({ context, config }) => {
  latestResult = useWorkspaceMenuResourceAccess(context, config);
  return null;
};

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderHarness = (props: IHarnessProps): void => {
  root = createRoot(container!);
  React.act(() => {
    root!.render(<Harness {...props} />);
  });
};

const rerenderHarness = (props: IHarnessProps): void => {
  React.act(() => {
    root!.render(<Harness {...props} />);
  });
};

// SM2A deterministic-harness pattern: bounded act() rounds that stop as soon
// as `settled` holds; it never blocks on an unresolved gate, so a regression
// can only produce an explicit assertion failure.
const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await Promise.resolve();
    });
  }
};

const unmount = (): void => {
  if (root) React.act(() => root!.unmount());
  root = undefined;
  latestResult = undefined;
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  window.sessionStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  unmount();
  container?.remove();
  container = undefined;
  vi.restoreAllMocks();
});

describe('useWorkspaceMenuResourceAccess', () => {
  it('stays resolved without issuing requests when no top-level resources exist', async () => {
    const stub = createStubContext();
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'anchor', text: 'Anchor', href: '#section' }],
    };

    renderHarness({ context: stub.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved');

    expect(latestResult?.topLevelState.status).toBe('resolved');
    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(0);
    expect(stub.get).not.toHaveBeenCalled();
  });

  it('resolves top-level items, writes the sessionStorage cache and serves cache hits without duplicate requests', async () => {
    const stub = createStubContext({ probeBehavior: { kind: 'allow-site' } });
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };

    renderHarness({ context: stub.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);

    expect(stub.getUrls).toEqual([
      `${SITE_URL}/_api/web?$select=Id,EffectiveBasePermissions`,
    ]);

    const resource = deriveWorkspaceMenuResourceAccessFromHref(SITE_URL, SITE_URL)!;
    const cacheKey = `spteck-mega-menu-resource:tenant-${stubCounter}:${stub.loginName}:${createWorkspaceMenuResourceKey(resource)}`;
    const cached = JSON.parse(window.sessionStorage.getItem(cacheKey) ?? 'null') as { allowed: boolean } | null;
    expect(cached?.allowed).toBe(true);

    // A fresh hook instance (e.g. remount) must reuse the cache without any
    // additional SharePoint probe.
    unmount();
    renderHarness({ context: stub.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);
    expect(stub.get).toHaveBeenCalledTimes(1);
  });

  it('fails closed and does not cache when a probe request throws', async () => {
    const stub = createStubContext({ probeBehavior: { kind: 'throw' } });
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };

    renderHarness({ context: stub.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.deniedResourceKeys.size === 1);

    const resource = deriveWorkspaceMenuResourceAccessFromHref(SITE_URL, SITE_URL)!;
    expect(latestResult?.topLevelState.deniedResourceKeys.has(
      createWorkspaceMenuResourceKey(resource),
    )).toBe(true);
    // Transient failures are deliberately not cached.
    expect(window.sessionStorage.length).toBe(0);
  });

  it('resolves branches lazily, deduplicates concurrent calls and ignores repeat calls', async () => {
    const stub = createStubContext();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    const branchItem: IWorkspaceMenuItemConfig = {
      key: 'tasks',
      text: 'Tasks',
      href: `${SITE_URL}/Lists/Tasks`,
      items: [{ key: 'all-items', text: 'All Items', href: childHref }],
    };
    const config: IWorkspaceMenuConfig = { items: [branchItem] };

    renderHarness({ context: stub.context, config });
    // The top-level item resolves, but the child is only probed on demand.
    await settleGate(() => latestResult?.topLevelState.status === 'resolved');
    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(1);

    // The child is only probed on demand: no request beyond the single
    // top-level site probe was issued.
    const urlsBeforeBranch = stub.getUrls.length;
    expect(urlsBeforeBranch).toBe(1);

    const firstCall = latestResult!.resolveBranch(branchItem);
    const secondCall = latestResult!.resolveBranch(branchItem);
    await settleGate(() => latestResult?.branchStates.get('tasks')?.status === 'resolved');
    await React.act(async () => {
      await Promise.all([firstCall, secondCall]);
    });

    const branchState = latestResult?.branchStates.get('tasks');
    const resource = deriveWorkspaceMenuResourceAccessFromHref(childHref, SITE_URL)!;
    expect(branchState?.allowedResourceKeys.has(createWorkspaceMenuResourceKey(resource))).toBe(true);

    // Exactly one probe per unique resource: the concurrent duplicate call
    // must not have re-issued any request.
    expect(stub.getUrls.length - urlsBeforeBranch).toBe(1);

    // A subsequent call after resolution is a no-op.
    const urlsBefore = stub.getUrls.length;
    await React.act(async () => {
      await latestResult!.resolveBranch(branchItem);
    });
    expect(stub.getUrls).toHaveLength(urlsBefore);
  });

  it('re-probes when the cached sessionStorage entry has expired', async () => {
    const stub = createStubContext();
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };
    const resource = deriveWorkspaceMenuResourceAccessFromHref(SITE_URL, SITE_URL)!;
    const cacheKey = `spteck-mega-menu-resource:tenant-${stubCounter}:${stub.loginName}:${createWorkspaceMenuResourceKey(resource)}`;
    window.sessionStorage.setItem(cacheKey, JSON.stringify({
      allowed: true,
      expiresAt: Date.now() - 1,
    }));

    renderHarness({ context: stub.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);

    expect(stub.getUrls).toHaveLength(1);
    // The expired entry was replaced with a fresh one.
    const cached = JSON.parse(window.sessionStorage.getItem(cacheKey) ?? 'null') as { expiresAt: number };
    expect(cached.expiresAt).toBeGreaterThan(Date.now());
  });

  it('discards a pending resolution when the SPFx context is superseded', async () => {
    // Context A parks every probe; context B (different tenant/user, so a
    // different cache scope) resolves immediately and allows the resource.
    const stubA = createStubContext({ probeBehavior: { kind: 'hold' } });
    stubA.holdProbes();
    const stubB = createStubContext({ probeBehavior: { kind: 'allow' } });
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };

    renderHarness({ context: stubA.context, config });
    await settleGate(() => stubA.getUrls.length === 1);

    rerenderHarness({ context: stubB.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);

    // Release the superseded context's probe afterwards: its response must
    // never reach state (the B result stays authoritative).
    stubA.releaseProbes();
    await settleGate(() => false);

    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(1);
    const resource = deriveWorkspaceMenuResourceAccessFromHref(SITE_URL, SITE_URL)!;
    expect(latestResult?.topLevelState.deniedResourceKeys.size).toBe(0);
    expect(latestResult?.topLevelState.allowedResourceKeys.has(
      createWorkspaceMenuResourceKey(resource),
    )).toBe(true);
  });

  it('never probes explicit inheritFromParent resources at the top level or in branches', async () => {
    // An explicitly declared inherited resource must be excluded from the
    // probe sets (inheritance is never inferred), so no request is issued
    // for it — neither during the top-level resolution nor the lazy branch.
    const stub = createStubContext();
    const config: IWorkspaceMenuConfig = {
      items: [{
        key: 'site',
        text: 'Site',
        href: SITE_URL,
        resourceAccess: { type: 'site', siteUrl: SITE_URL, inheritFromParent: true },
        items: [{
          key: 'inherited-child',
          text: 'Inherited child',
          href: `${SITE_URL}/Lists/Tasks`,
          resourceAccess: {
            type: 'library',
            siteUrl: SITE_URL,
            listId: 'inherited-list-id',
            inheritFromParent: true,
          },
        }],
      }],
    };

    renderHarness({ context: stub.context, config });
    await settleGate(() => false);

    // Every probe in this run would come from the inherited resources.
    expect(stub.getUrls).toHaveLength(0);

    const branchItem = config.items[0];
    await React.act(async () => {
      await latestResult!.resolveBranch(branchItem);
    });
    await settleGate(() => false);
    expect(stub.getUrls).toHaveLength(0);
    // The inherited branch resolves without any probed resource keys.
    expect(latestResult?.branchStates.get('site')?.status).toBe('resolved');
    expect(latestResult?.branchStates.get('site')?.allowedResourceKeys.size).toBe(0);
  });

  // ---------------------------------------------------------------------
  // SM2B regression tests: scope-generation binding for context transitions.
  // ---------------------------------------------------------------------

  it('fails closed on the first render after a context transition and discards the obsolete scope success', async () => {
    // Scope A parks every probe. Its config has NO top-level resource (a
    // pure anchor plus a branch whose parent has no href), so scope A
    // reaches a resolved empty top level deterministically.
    const stubA = createStubContext({ probeBehavior: { kind: 'hold' } });
    stubA.holdProbes();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    const branchItem: IWorkspaceMenuItemConfig = {
      key: 'tasks',
      text: 'Tasks',
      items: [{ key: 'all-items', text: 'All Items', href: childHref }],
    };
    const configA: IWorkspaceMenuConfig = {
      items: [{ key: 'anchor', text: 'Anchor', href: '#section' }, branchItem],
    };

    renderHarness({ context: stubA.context, config: configA });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved');
    let firstCall!: Promise<void>;
    React.act(() => {
      firstCall = latestResult!.resolveBranch(branchItem);
    });

    // Scope B: a different user and tenant with its own resolvable site.
    const stubB = createStubContext({ probeBehavior: { kind: 'allow-site' } });
    const configB: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };
    rerenderHarness({ context: stubB.context, config: configB });

    // Fail closed: the very first render of the new scope exposes a resolving
    // top level with empty sets and NO branch state from scope A — before any
    // effect or async completion runs.
    expect(latestResult?.topLevelState.status).toBe('resolving');
    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(0);
    expect(latestResult?.branchStates.size).toBe(0);
    expect(latestResult?.branchStates.has('tasks')).toBe(false);

    // Release the obsolete scope: its success must never land in state.
    stubA.releaseProbes();
    await React.act(async () => {
      await firstCall;
    });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);

    expect(latestResult?.topLevelState.status).toBe('resolved');
    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(1);
    expect(latestResult?.branchStates.size).toBe(0);
    expect(latestResult?.branchStates.has('tasks')).toBe(false);
  });

  it('rejects an obsolete branch failure after the scope was superseded', async () => {
    // Scope A parks its branch probe; only after the scope transition does
    // the parked request fail.
    const stubA = createStubContext({ probeBehavior: { kind: 'hold' } });
    stubA.holdProbes();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    const branchItem: IWorkspaceMenuItemConfig = {
      key: 'tasks',
      text: 'Tasks',
      items: [{ key: 'all-items', text: 'All Items', href: childHref }],
    };
    const configA: IWorkspaceMenuConfig = { items: [branchItem] };

    renderHarness({ context: stubA.context, config: configA });
    await settleGate(() => false);
    let firstCall!: Promise<void>;
    React.act(() => {
      firstCall = latestResult!.resolveBranch(branchItem);
    });
    expect(latestResult?.branchStates.get('tasks')?.status).toBe('resolving');

    // Transition to scope B before the obsolete request settles.
    const stubB = createStubContext({ probeBehavior: { kind: 'allow-site' } });
    const configB: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };
    rerenderHarness({ context: stubB.context, config: configB });

    // Make the parked obsolete request fail once released, then release it.
    stubA.setProbeBehavior({ kind: 'throw' });
    stubA.releaseProbes();
    await React.act(async () => {
      await firstCall;
    });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);

    // The current scope's resolved state is intact and carries no failed
    // branch entry from the obsolete scope.
    expect(latestResult?.topLevelState.status).toBe('resolved');
    expect(latestResult?.branchStates.size).toBe(0);
    expect(latestResult?.branchStates.get('tasks')).toBeUndefined();
  });

  it('never adopts or evicts an in-flight branch request across a scope transition', async () => {
    // Both scopes park their probes so the obsolete request is still
    // in flight while the current scope starts its own resolution.
    const stubA = createStubContext({ probeBehavior: { kind: 'hold' } });
    stubA.holdProbes();
    const stubB = createStubContext({ probeBehavior: { kind: 'hold' } });
    stubB.holdProbes();

    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    const branchItem: IWorkspaceMenuItemConfig = {
      key: 'tasks',
      text: 'Tasks',
      items: [{ key: 'all-items', text: 'All Items', href: childHref }],
    };
    const configA: IWorkspaceMenuConfig = { items: [branchItem] };
    const configB: IWorkspaceMenuConfig = { items: [branchItem] };

    renderHarness({ context: stubA.context, config: configA });
    await settleGate(() => false);
    let obsoleteCall!: Promise<void>;
    React.act(() => {
      obsoleteCall = latestResult!.resolveBranch(branchItem);
    });

    rerenderHarness({ context: stubB.context, config: configB });

    // The current scope issues its OWN probe instead of adopting the
    // obsolete scope's in-flight request. The auto resource for
    // /sites/project/Lists/Tasks/AllItems.aspx resolves through
    // GetListUsingPath on the parent list path.
    let currentCall!: Promise<void>;
    React.act(() => {
      currentCall = latestResult!.resolveBranch(branchItem);
    });
    await settleGate(() => stubB.getUrls.some((url) => url.includes(LIST_PROBE_MARKER)));
    expect(stubB.getUrls.some((url) => url.includes(LIST_PROBE_MARKER))).toBe(true);

    // The obsolete request finishes while the current scope's request is
    // still parked: it must not evict the current scope's in-flight entry.
    stubA.releaseProbes();
    await React.act(async () => {
      await obsoleteCall;
    });

    // A repeat call while the current request is still parked must not
    // re-issue a probe (in-flight deduplication within the scope survives).
    const probesBeforeRelease = stubB.getUrls.length;
    await React.act(async () => {
      await latestResult!.resolveBranch(branchItem);
    });
    expect(stubB.getUrls).toHaveLength(probesBeforeRelease);

    // Releasing the current scope resolves it exactly once, through its own
    // request, without any duplicate probe caused by the obsolete one.
    stubB.releaseProbes();
    await React.act(async () => {
      await currentCall;
    });
    await settleGate(() => latestResult?.branchStates.get('tasks')?.status === 'resolved');

    const branchState = latestResult?.branchStates.get('tasks');
    const resource = deriveWorkspaceMenuResourceAccessFromHref(childHref, SITE_URL)!;
    expect(branchState?.allowedResourceKeys.has(createWorkspaceMenuResourceKey(resource))).toBe(true);
    const childProbes = stubB.getUrls.filter((url) => url.includes(LIST_PROBE_MARKER));
    expect(childProbes).toHaveLength(1);
  });

  it('preserves lazy resolution, tenant-scoped caching and permission inheritance across scope transitions', async () => {
    // Scope A resolves a site link; its cache entry is tenant/user scoped.
    const stubA = createStubContext({ probeBehavior: { kind: 'allow-site' } });
    const configA: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };
    renderHarness({ context: stubA.context, config: configA });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);
    expect(stubA.getUrls).toHaveLength(1);

    // Scope B shares the login name but lives in a DIFFERENT tenant, so the
    // sessionStorage cache must not be reused: it issues its own probe.
    const stubB = createStubContext({
      loginName: stubA.loginName,
      tenantId: `tenant-b-${stubCounter}`,
      probeBehavior: { kind: 'allow-site' },
    });
    rerenderHarness({ context: stubB.context, config: configA });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);
    expect(stubB.getUrls).toHaveLength(1);

    // Scope C shares the SAME tenant and user as scope B: the transition
    // keeps the tenant/user-scoped cache, so no probe is re-issued and the
    // explicit inheritFromParent inheritance is still honoured without
    // probing the branch.
    const stubC = createStubContext({
      loginName: stubA.loginName,
      tenantId: `tenant-b-${stubCounter}`,
      probeBehavior: { kind: 'allow-site' },
    });
    const configC: IWorkspaceMenuConfig = {
      items: [{
        key: 'site',
        text: 'Site',
        href: SITE_URL,
        items: [{
          key: 'inherited-child',
          text: 'Inherited child',
          href: `${SITE_URL}/Lists/Tasks`,
          resourceAccess: {
            type: 'library',
            siteUrl: SITE_URL,
            listId: 'inherited-list-id',
            inheritFromParent: true,
          },
        }],
      }],
    };
    rerenderHarness({ context: stubC.context, config: configC });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.allowedResourceKeys.size === 1);
    expect(stubC.getUrls).toHaveLength(0);

    const branchItem = configC.items[0];
    await React.act(async () => {
      await latestResult!.resolveBranch(branchItem);
    });
    // Inherited branch: resolved without probing under the new scope.
    expect(stubC.getUrls).toHaveLength(0);
    expect(latestResult?.branchStates.get('site')?.status).toBe('resolved');
    expect(latestResult?.branchStates.get('site')?.allowedResourceKeys.size).toBe(0);
  });

  // ---------------------------------------------------------------------
  // SM2B-R2 regression tests: cache-write and callback guards for
  // superseded scope generations.
  // ---------------------------------------------------------------------

  it('never lets a superseded generation write its authorization results to the shared cache', async () => {
    // Regression: scope A starts an ALLOWED probe for the site resource and
    // parks it; scope B (same tenant/user, therefore the SAME sessionStorage
    // cache scope) resolves the same resource as DENIED. A completes late.
    // The superseded generation must not persist its outcome, so a later
    // resolution stays denied.
    const stubA = createStubContext({
      loginName: 'shared@contoso.com',
      tenantId: 'shared-tenant',
      probeBehavior: { kind: 'hold' },
    });
    stubA.holdProbes();
    const stubB = createStubContext({
      loginName: 'shared@contoso.com',
      tenantId: 'shared-tenant',
      probeBehavior: { kind: 'deny' },
    });
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'site', text: 'Site', href: SITE_URL }],
    };

    renderHarness({ context: stubA.context, config });
    await settleGate(() => false);
    // Scope A's probe is parked in flight.
    expect(stubA.getUrls).toHaveLength(1);

    rerenderHarness({ context: stubB.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.deniedResourceKeys.size === 1);

    const resource = deriveWorkspaceMenuResourceAccessFromHref(SITE_URL, SITE_URL)!;
    const cacheKey = `spteck-mega-menu-resource:shared-tenant:shared@contoso.com:${createWorkspaceMenuResourceKey(resource)}`;
    const cachedAfterB = JSON.parse(window.sessionStorage.getItem(cacheKey) ?? 'null') as { allowed: boolean } | null;
    expect(cachedAfterB?.allowed).toBe(false);

    // A completes late: its superseded ALLOW outcome must never be written.
    stubA.releaseProbes();
    await settleGate(() => false);
    const cachedAfterALate = JSON.parse(window.sessionStorage.getItem(cacheKey) ?? 'null') as { allowed: boolean } | null;
    expect(cachedAfterALate?.allowed).toBe(false);

    // A subsequent resolution under a fresh scope stays DENIED (the cache
    // still holds B's verdict, not A's late one).
    const stubC = createStubContext({
      loginName: 'shared@contoso.com',
      tenantId: 'shared-tenant',
      probeBehavior: { kind: 'deny' },
    });
    rerenderHarness({ context: stubC.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved'
      && latestResult.topLevelState.deniedResourceKeys.size === 1);
    expect(latestResult?.topLevelState.allowedResourceKeys.size).toBe(0);
    // The cached denied verdict served the resolution: no re-probe issued.
    expect(stubC.getUrls).toHaveLength(0);
  });

  it('rejects a resolveBranch callback from a superseded generation before any request or state change', async () => {
    const stubA = createStubContext();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    const branchItem: IWorkspaceMenuItemConfig = {
      key: 'tasks',
      text: 'Tasks',
      items: [{ key: 'all-items', text: 'All Items', href: childHref }],
    };
    const config: IWorkspaceMenuConfig = { items: [branchItem] };

    renderHarness({ context: stubA.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved');
    // Capture the callback bound to scope A, then transition to scope B.
    const retainedResolveBranch = latestResult!.resolveBranch;
    const stubB = createStubContext();
    rerenderHarness({ context: stubB.context, config });
    await settleGate(() => latestResult?.topLevelState.status === 'resolved');

    const urlsBefore = stubB.getUrls.length;
    const sessionBefore = window.sessionStorage.length;
    await React.act(async () => {
      await retainedResolveBranch(branchItem);
    });

    // The obsolete callback is a no-op: no HTTP request, no cache write and
    // no branch state committed under the current scope.
    expect(stubB.getUrls).toHaveLength(urlsBefore);
    expect(window.sessionStorage.length).toBe(sessionBefore);
    expect(latestResult?.branchStates.size).toBe(0);
    expect(latestResult?.branchStates.get('tasks')).toBeUndefined();
  });
});