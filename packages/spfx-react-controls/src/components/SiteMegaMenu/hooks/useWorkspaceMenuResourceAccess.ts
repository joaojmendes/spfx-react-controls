// Copy-first port of the source useWorkspaceMenuResourceAccess.ts
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/useWorkspaceMenuResourceAccess.ts).
// Adaptations (no semantic change): `context` typed as BaseComponentContext
// (the source only used pageContext/spHttpClient members that
// BaseComponentContext structurally provides); imports retargeted to this
// library's SiteMegaMenu layout; hook/result names SharePointMegaMenu*/
// WorkspaceMenu* kept where they name this port; console.warn prefix kept as
// in the source. The source's `unique.forEach` iteration is preserved verbatim
// (copy-first migration safeguard; recorded as a legacy construct, not a
// behavioral one).
import * as React from 'react';
import { SPHttpClient, type SPHttpClientResponse } from '@microsoft/sp-http';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuResourceAccessConfig } from '../models/IWorkspaceMenuResourceAccessConfig';
import type { IWorkspaceMenuResourceAccessState } from '../models/IWorkspaceMenuResourceAccessState';
import type { IUseWorkspaceMenuResourceAccessResult } from '../models/IUseWorkspaceMenuResourceAccessResult';
import {
  collectWorkspaceMenuBranchResources,
  collectWorkspaceMenuTopLevelResources,
  createWorkspaceMenuResourceKey,
  deduplicateWorkspaceMenuResources,
} from '../utils/workspaceMenuResourceAccess';
export type { IUseWorkspaceMenuResourceAccessResult } from '../models/IUseWorkspaceMenuResourceAccessResult';

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CONCURRENCY = 4;
const SHAREPOINT_HEADERS = { Accept: 'application/json;odata=nometadata' };

interface ICachedAccessResult {
  allowed: boolean;
  expiresAt: number;
}

interface ISharePointBasePermissions {
  High?: string | number;
  Low?: string | number;
  high?: string | number;
  low?: string | number;
}

interface ISharePointPermissionsPayload {
  EffectiveBasePermissions?: ISharePointBasePermissions;
  ListItemAllFields?: { EffectiveBasePermissions?: ISharePointBasePermissions };
}

interface IProbeDefinition {
  url: string;
  /** Every permission in this collection must be present. */
  requiredAll?: readonly number[];
  /** At least one permission in this collection must be present. */
  requiredAny?: readonly number[];
}

const EMPTY_RESOLVED_STATE: IWorkspaceMenuResourceAccessState = {
  status: 'resolved',
  allowedResourceKeys: new Set<string>(),
  deniedResourceKeys: new Set<string>(),
};

const EMPTY_BRANCH_STATES: ReadonlyMap<string, IWorkspaceMenuResourceAccessState> =
  new Map<string, IWorkspaceMenuResourceAccessState>();

/** One authorization/evaluation generation for a (context, config) scope pair. */
interface IScopeRecord {
  key: Readonly<{ context: BaseComponentContext | undefined; config: IWorkspaceMenuConfig }>;
  context: BaseComponentContext | undefined;
  config: IWorkspaceMenuConfig;
}

type IScopeKey = IScopeRecord['key'];

/** In-flight branch requests are tagged with the scope that created them. */
interface IInFlightBranchRequest {
  scopeKey: IScopeKey;
  request: Promise<IWorkspaceMenuResourceAccessState>;
}

const escapeODataString = (value: string): string => value.replace(/'/g, "''");
const normalizeGuid = (value: string): string => value.trim().replace(/[{}]/g, '');
const trimTrailingSlash = (value: string): string => value.trim().replace(/\/$/, '');

// Microsoft.SharePoint.Client.PermissionKind values.
const PermissionKind = {
  ViewListItems: 1,
  OpenItems: 6,
  Open: 17,
  ViewPages: 18,
} as const;

const readPermissionWord = (value: string | number | undefined): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed >>> 0 : 0;
};

const hasPermissionKind = (permissions: ISharePointBasePermissions | undefined, permissionKind: number): boolean => {
  if (!permissions || permissionKind < 0 || permissionKind > 63) return false;
  // PermissionKind values are one-based positions in SP.BasePermissions.
  // ViewListItems (1) is the first bit in Low, Open (17) is bit 16, etc.
  const bitIndex = permissionKind - 1;
  const isHigh = bitIndex >= 32;
  const bit = isHigh ? bitIndex - 32 : bitIndex;
  const word = readPermissionWord(isHigh
    ? permissions.High ?? permissions.high
    : permissions.Low ?? permissions.low);
  return (word & (2 ** bit)) !== 0;
};

const getEffectivePermissions = (payload: ISharePointPermissionsPayload): ISharePointBasePermissions | undefined =>
  payload.EffectiveBasePermissions ?? payload.ListItemAllFields?.EffectiveBasePermissions;

const hasRequiredPermissions = (
  payload: ISharePointPermissionsPayload,
  probe: Pick<IProbeDefinition, 'requiredAll' | 'requiredAny'>,
): boolean => {
  const effective = getEffectivePermissions(payload);
  if (!effective) return false;

  const allSatisfied = !probe.requiredAll?.length
    || probe.requiredAll.every((permission) => hasPermissionKind(effective, permission));
  const anySatisfied = !probe.requiredAny?.length
    || probe.requiredAny.some((permission) => hasPermissionKind(effective, permission));

  return allSatisfied && anySatisfied;
};

const createCachePrefix = (context: BaseComponentContext): string => {
  const tenant = String(context.pageContext.legacyPageContext?.aadTenantId ?? '').trim();
  const user = context.pageContext.user?.loginName ?? context.pageContext.user?.email ?? 'anonymous';
  return `spteck-mega-menu-resource:${tenant}:${user}:`;
};

const readCachedResult = (cacheKey: string): boolean | undefined => {
  try {
    const raw = window.sessionStorage.getItem(cacheKey);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as ICachedAccessResult;
    if (parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(cacheKey);
      return undefined;
    }
    return parsed.allowed;
  } catch {
    return undefined;
  }
};

const writeCachedResult = (cacheKey: string, allowed: boolean): void => {
  try {
    const value: ICachedAccessResult = { allowed, expiresAt: Date.now() + CACHE_TTL_MS };
    window.sessionStorage.setItem(cacheKey, JSON.stringify(value));
  } catch {
    // sessionStorage may be unavailable; React state and in-flight maps still prevent duplicate work.
  }
};

const resolveWithConcurrency = async <T, R>(
  values: readonly T[],
  concurrency: number,
  worker: (value: T) => Promise<R>,
): Promise<R[]> => {
  const results = new Array<R>(values.length);
  let cursor = 0;

  const run = async (): Promise<void> => {
    while (cursor < values.length) {
      const index = cursor++;
      results[index] = await worker(values[index]);
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, values.length) }, run));
  return results;
};

const getListPathAndItemId = (target: URL): { listPath?: string; itemId?: number; resourcePath?: string } => {
  const decodedPath = decodeURIComponent(target.pathname).replace(/\/$/, '');
  const segments = decodedPath.split('/').filter(Boolean);
  const formsIndex = segments.findIndex((segment) => segment.toLocaleLowerCase() === 'forms');
  const listsIndex = segments.findIndex((segment) => segment.toLocaleLowerCase() === 'lists');
  let listPath: string | undefined;

  if (listsIndex >= 0 && segments.length > listsIndex + 1) {
    listPath = `/${segments.slice(0, listsIndex + 2).join('/')}`;
  } else if (formsIndex > 0) {
    listPath = `/${segments.slice(0, formsIndex).join('/')}`;
  }

  const upperId = target.searchParams.get('ID');
  const lowerId = target.searchParams.get('id');
  const rootFolder = target.searchParams.get('RootFolder');
  const resourcePathValue = [lowerId, rootFolder].find((candidate) => candidate?.trim().startsWith('/'));
  const parsedId = upperId ? Number.parseInt(upperId, 10) : Number.NaN;
  return {
    listPath,
    itemId: Number.isFinite(parsedId) && parsedId > 0 ? parsedId : undefined,
    resourcePath: resourcePathValue ? decodeURIComponent(resourcePathValue) : undefined,
  };
};

const buildExplicitProbe = (resource: IWorkspaceMenuResourceAccessConfig): IProbeDefinition | undefined => {
  const siteUrl = trimTrailingSlash(resource.siteUrl);
  if (!siteUrl) return undefined;

  switch (resource.type) {
    case 'site':
      return {
        url: `${siteUrl}/_api/web?$select=Id,EffectiveBasePermissions`,
        requiredAll: [PermissionKind.Open, PermissionKind.ViewPages],
      };
    case 'list':
    case 'library':
      return resource.listId ? {
        url: `${siteUrl}/_api/web/lists(guid'${normalizeGuid(resource.listId)}')?$select=Id,EffectiveBasePermissions`,
        requiredAll: [PermissionKind.ViewListItems],
      } : undefined;
    case 'page':
    case 'listItem':
      return resource.listId && resource.itemId !== undefined ? {
        url: `${siteUrl}/_api/web/lists(guid'${normalizeGuid(resource.listId)}')/items(${resource.itemId})?$select=Id,EffectiveBasePermissions`,
        requiredAll: [PermissionKind.ViewListItems],
      } : undefined;
    case 'file':
      return resource.serverRelativeUrl ? {
        url: `${siteUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${escapeODataString(resource.serverRelativeUrl)}')/ListItemAllFields?$select=Id,EffectiveBasePermissions`,
        requiredAll: [PermissionKind.ViewListItems],
      } : undefined;
    case 'folder':
      return resource.serverRelativeUrl ? {
        url: `${siteUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${escapeODataString(resource.serverRelativeUrl)}')/ListItemAllFields?$select=Id,EffectiveBasePermissions`,
        requiredAll: [PermissionKind.ViewListItems],
      } : undefined;
    default:
      return undefined;
  }
};

const buildAutomaticProbes = (resource: IWorkspaceMenuResourceAccessConfig): IProbeDefinition[] => {
  if (!resource.targetUrl || !resource.serverRelativeUrl) return [];
  const siteUrl = trimTrailingSlash(resource.siteUrl);
  const target = new URL(resource.targetUrl);
  const { listPath, itemId, resourcePath } = getListPathAndItemId(target);
  const exactServerRelativePath = resourcePath ?? resource.serverRelativeUrl;
  const path = escapeODataString(exactServerRelativePath);
  const probes: IProbeDefinition[] = [];

  if (listPath && itemId !== undefined) {
    probes.push({
      url: `${siteUrl}/_api/web/GetListUsingPath(decodedUrl='${escapeODataString(listPath)}')/items(${itemId})?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
    return probes;
  }

  if (listPath && !resourcePath) {
    probes.push({
      url: `${siteUrl}/_api/web/GetListUsingPath(decodedUrl='${escapeODataString(listPath)}')?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
    return probes;
  }

  const fileName = exactServerRelativePath.split('/').pop() ?? '';
  const looksLikeFile = /\.[a-z0-9]{1,12}$/i.test(fileName);

  if (looksLikeFile) {
    probes.push({
      url: `${siteUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${path}')/ListItemAllFields?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
  } else {
    // A library/list root is cheaper and more precise than treating it as a generic folder.
    probes.push({
      url: `${siteUrl}/_api/web/GetListUsingPath(decodedUrl='${path}')?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
    probes.push({
      url: `${siteUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${path}')/ListItemAllFields?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
    probes.push({
      url: `${siteUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${path}')/ListItemAllFields?$select=Id,EffectiveBasePermissions`,
      requiredAll: [PermissionKind.ViewListItems],
    });
  }

  return probes;
};

const readPermissionsPayload = async (response: SPHttpClientResponse): Promise<ISharePointPermissionsPayload | undefined> => {
  try {
    return await response.json() as ISharePointPermissionsPayload;
  } catch {
    return undefined;
  }
};

const executeProbe = async (
  context: BaseComponentContext,
  probe: IProbeDefinition,
): Promise<'allowed' | 'denied' | 'notFound' | 'transient'> => {
  try {
    const response = await context.spHttpClient.get(
      probe.url,
      SPHttpClient.configurations.v1,
      { headers: SHAREPOINT_HEADERS },
    );

    if (response.status === 404) return 'notFound';
    if (response.status === 429 || response.status >= 500) return 'transient';
    if (!response.ok) return 'denied';

    const payload = await readPermissionsPayload(response);
    return payload && hasRequiredPermissions(payload, probe) ? 'allowed' : 'denied';
  } catch (error) {
    console.warn('SharePointMegaMenu: exact resource access probe failed.', error);
    return 'transient';
  }
};

const resolveResourceAccess = async (
  context: BaseComponentContext,
  resource: IWorkspaceMenuResourceAccessConfig,
): Promise<{ allowed: boolean; cacheable: boolean }> => {
  const probes = resource.type === 'auto'
    ? buildAutomaticProbes(resource)
    : [buildExplicitProbe(resource)].filter((probe): probe is IProbeDefinition => !!probe);

  if (probes.length === 0) return { allowed: false, cacheable: true };

  for (const probe of probes) {
    const result = await executeProbe(context, probe);
    if (result === 'allowed') return { allowed: true, cacheable: true };
    if (result === 'denied') return { allowed: false, cacheable: true };
    if (result === 'transient') return { allowed: false, cacheable: false };
    // A 404 can mean this automatic candidate is the wrong object type; try the next exact candidate.
  }

  return { allowed: false, cacheable: true };
};

export const useWorkspaceMenuResourceAccess = (
  context: BaseComponentContext | undefined,
  config: IWorkspaceMenuConfig,
): IUseWorkspaceMenuResourceAccessResult => {
  // SM2B hardening (deviation from source): asynchronous results are bound to
  // an explicit scope generation. The source guarded only the top-level
  // promise with a closure-local `cancelled` flag, so (1) a superseded
  // branch resolution could still write its success or failure into state,
  // (2) an obsolete `resolveBranch` finally-block could delete the CURRENT
  // scope's in-flight entry for the same key (letting a later call fire a
  // duplicate request), and (3) the first render after a context or config
  // change still exposed the previous scope's `resolved` allow/deny sets.
  // Every scope now owns a unique generation record installed during render;
  // async completions only apply while their captured generation is still the
  // active one, and the exposed state fails closed (resolving, empty sets)
  // whenever the stored snapshot does not match the active scope — including
  // the very first render after an identity transition, before any effect
  // runs. Lazy resolution, the sessionStorage cache (already tenant/user
  // scoped) and explicit permission inheritance are unchanged.
  const scopeRef = React.useRef<IScopeRecord>({
    key: { context: undefined, config: { items: [] } },
    context: undefined,
    config: { items: [] },
  });
  if (scopeRef.current.context !== context || scopeRef.current.config !== config) {
    // A fresh scope record per actual scope change — idempotent across
    // re-renders and strict-mode double renders because the identity inputs
    // are unchanged when nothing changed.
    scopeRef.current = {
      key: { context, config },
      context,
      config,
    };
  }
  const activeScope = scopeRef.current;
  const activeScopeKey = activeScope.key;

  const [topLevelSnapshot, setTopLevelSnapshot] = React.useState<{
    scopeKey: Readonly<{ context: BaseComponentContext | undefined; config: IWorkspaceMenuConfig }>;
    state: IWorkspaceMenuResourceAccessState;
  }>({ scopeKey: activeScopeKey, state: EMPTY_RESOLVED_STATE });
  const [branchSnapshot, setBranchSnapshot] = React.useState<{
    scopeKey: Readonly<{ context: BaseComponentContext | undefined; config: IWorkspaceMenuConfig }>;
    states: ReadonlyMap<string, IWorkspaceMenuResourceAccessState>;
  }>({ scopeKey: activeScopeKey, states: new Map<string, IWorkspaceMenuResourceAccessState>() });
  const inFlightRef = React.useRef(new Map<string, IInFlightBranchRequest>());
  const cachePrefix = React.useMemo(() => (context ? createCachePrefix(context) : ''), [context]);

  // Fail closed: state produced under an obsolete scope is never exposed.
  // A scope transition therefore yields an empty `resolving` state on the
  // first committed render, until this scope's own resolution completes.
  const topLevelState = topLevelSnapshot.scopeKey === activeScopeKey
    ? topLevelSnapshot.state
    : { status: 'resolving' as const, allowedResourceKeys: new Set<string>(), deniedResourceKeys: new Set<string>() };
  const branchStates = branchSnapshot.scopeKey === activeScopeKey
    ? branchSnapshot.states
    : EMPTY_BRANCH_STATES;

  // Mirror only the ACTIVE scope's branch states (same render-phase mirror
  // pattern as the source). The mirror feeds the lazy deduplication check in
  // resolveBranch: after a scope transition — and before this scope's effect
  // commits its own empty state — the mirror must be empty, so obsolete
  // scope states can never suppress a resolution started under the current
  // scope.
  const branchStatesRef = React.useRef(branchSnapshot.states);
  branchStatesRef.current = branchSnapshot.scopeKey === activeScopeKey
    ? branchSnapshot.states
    : EMPTY_BRANCH_STATES;

  const resolveResources = React.useCallback(async (
    scope: IScopeRecord,
    resources: readonly IWorkspaceMenuResourceAccessConfig[],
  ): Promise<IWorkspaceMenuResourceAccessState> => {
    const unique = deduplicateWorkspaceMenuResources(resources);
    if (!scope.context || unique.length === 0) return EMPTY_RESOLVED_STATE;

    const allowed = new Set<string>();
    const denied = new Set<string>();
    const pending: IWorkspaceMenuResourceAccessConfig[] = [];

    unique.forEach((resource) => {
      const key = createWorkspaceMenuResourceKey(resource);
      const cached = readCachedResult(`${cachePrefix}${key}`);
      if (cached === true) allowed.add(key);
      else if (cached === false) denied.add(key);
      else pending.push(resource);
    });

    const scopeContext = scope.context;
    await resolveWithConcurrency(pending, MAX_CONCURRENCY, async (resource) => {
      const key = createWorkspaceMenuResourceKey(resource);
      const result = await resolveResourceAccess(scopeContext, resource);
      // SM2B-R2 hardening (deviation from source): the sessionStorage cache is
      // tenant/user scoped and survives scope transitions, so a superseded
      // generation must never persist its probe outcomes. A late completion of
      // an obsolete scope (e.g. an allowed probe that finishes after the
      // current scope already resolved the same resource as denied) could
      // otherwise overwrite the current verdict and flip it on the next
      // resolution. Only the still-active generation writes cache entries.
      if (scope.key !== scopeRef.current.key) return;
      (result.allowed ? allowed : denied).add(key);
      if (result.cacheable) writeCachedResult(`${cachePrefix}${key}`, result.allowed);
    });

    return { status: 'resolved', allowedResourceKeys: allowed, deniedResourceKeys: denied };
  }, [cachePrefix]);

  React.useEffect(() => {
    let cancelled = false;
    const { key: scopeKey, context: scopeContext, config: scopeConfig } = activeScope;
    const currentWebUrl = scopeContext?.pageContext.web.absoluteUrl ?? window.location.origin;
    const resources = collectWorkspaceMenuTopLevelResources(scopeConfig, currentWebUrl);

    if (resources.length === 0) {
      setTopLevelSnapshot({ scopeKey, state: EMPTY_RESOLVED_STATE });
      setBranchSnapshot({ scopeKey, states: new Map<string, IWorkspaceMenuResourceAccessState>() });
      inFlightRef.current.clear();
      return () => { cancelled = true; };
    }

    setTopLevelSnapshot({
      scopeKey,
      state: { status: 'resolving', allowedResourceKeys: new Set(), deniedResourceKeys: new Set() },
    });
    setBranchSnapshot({ scopeKey, states: new Map<string, IWorkspaceMenuResourceAccessState>() });
    inFlightRef.current.clear();

    resolveResources(activeScope, resources).then((state) => {
      // Reject obsolete successes: only the still-active scope may commit.
      if (!cancelled && scopeKey === scopeRef.current.key) {
        setTopLevelSnapshot({ scopeKey, state });
      }
    }).catch((error) => {
      console.warn('SharePointMegaMenu: failed to resolve top-level resource access.', error);
      // Reject obsolete failures: an obsolete error never overwrites the
      // current scope's state.
      if (!cancelled && scopeKey === scopeRef.current.key) {
        setTopLevelSnapshot({
          scopeKey,
          state: { status: 'failed', allowedResourceKeys: new Set(), deniedResourceKeys: new Set() },
        });
      }
    });

    return () => { cancelled = true; };
  }, [activeScope, resolveResources]);

  const resolveBranch = React.useCallback(async (item: IWorkspaceMenuItemConfig): Promise<void> => {
    const scope = activeScope;
    const scopeKey = scope.key;
    // SM2B-R2 hardening: a callback retained from a superseded generation is
    // rejected up front — before any HTTP request, cache write, state update
    // or in-flight map mutation. (The generation identity check below remains
    // as defense in depth for scopes superseded while the callback runs.)
    if (scopeKey !== scopeRef.current.key) return;
    const currentBranchStates = branchStatesRef.current;
    const existing = currentBranchStates.get(item.key);
    if (existing?.status === 'resolved' || existing?.status === 'resolving') return;

    // Every functional updater re-checks the scope key: when the scope was
    // superseded between the await and the state update, the updater is a
    // no-op and obsolete successes and failures are rejected.
    const applyBranchState = (
      branchKey: string,
      state: IWorkspaceMenuResourceAccessState,
    ): void => {
      setBranchSnapshot((current) => (
        current.scopeKey === scopeKey
          ? {
            scopeKey,
            states: new Map(current.states).set(branchKey, state),
          }
          : current
      ));
    };

    const currentWebUrl = scope.context?.pageContext.web.absoluteUrl ?? window.location.origin;
    const resources = collectWorkspaceMenuBranchResources(item, currentWebUrl);
    if (resources.length === 0) {
      applyBranchState(item.key, EMPTY_RESOLVED_STATE);
      return;
    }

    applyBranchState(item.key, {
      status: 'resolving',
      allowedResourceKeys: new Set(),
      deniedResourceKeys: new Set(),
    });

    // Only reuse an in-flight request when it belongs to the SAME scope: a
    // request created under a superseded scope must never be adopted here,
    // and a retained callback from an obsolete scope can never join or
    // replace the current scope's request.
    const existingRequest = inFlightRef.current.get(item.key);
    const entry: IInFlightBranchRequest = existingRequest?.scopeKey === scopeKey
      ? existingRequest
      : { scopeKey, request: resolveResources(activeScope, resources) };
    if (entry !== existingRequest) {
      inFlightRef.current.set(item.key, entry);
    }

    try {
      const state = await entry.request;
      // Reject obsolete successes: a resolution whose scope was superseded
      // mid-flight never lands in the current state (applyBranchState is a
      // no-op when the snapshot no longer belongs to this scope).
      applyBranchState(item.key, state);
    } catch (error) {
      console.warn(`SharePointMegaMenu: failed to resolve branch "${item.key}".`, error);
      // Reject obsolete failures: an obsolete error never overwrites the
      // current scope's branch state.
      applyBranchState(item.key, {
        status: 'failed',
        allowedResourceKeys: new Set(),
        deniedResourceKeys: new Set(),
      });
    } finally {
      // An obsolete request must never remove the CURRENT scope's in-flight
      // entry for the same key: only delete when this request is still the
      // registered one.
      if (inFlightRef.current.get(item.key) === entry) {
        inFlightRef.current.delete(item.key);
      }
    }
  }, [activeScope, resolveResources]);

  return { topLevelState, branchStates, resolveBranch };
};