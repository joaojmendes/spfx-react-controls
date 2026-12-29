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
  const [topLevelState, setTopLevelState] = React.useState<IWorkspaceMenuResourceAccessState>(EMPTY_RESOLVED_STATE);
  const [branchStates, setBranchStates] = React.useState<ReadonlyMap<string, IWorkspaceMenuResourceAccessState>>(
    new Map<string, IWorkspaceMenuResourceAccessState>(),
  );
  const inFlightRef = React.useRef(new Map<string, Promise<IWorkspaceMenuResourceAccessState>>());
  const branchStatesRef = React.useRef(branchStates);
  branchStatesRef.current = branchStates;
  const cachePrefix = React.useMemo(() => context ? createCachePrefix(context) : '', [context]);

  const resolveResources = React.useCallback(async (
    resources: readonly IWorkspaceMenuResourceAccessConfig[],
  ): Promise<IWorkspaceMenuResourceAccessState> => {
    const unique = deduplicateWorkspaceMenuResources(resources);
    if (!context || unique.length === 0) return EMPTY_RESOLVED_STATE;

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

    await resolveWithConcurrency(pending, MAX_CONCURRENCY, async (resource) => {
      const key = createWorkspaceMenuResourceKey(resource);
      const result = await resolveResourceAccess(context, resource);
      (result.allowed ? allowed : denied).add(key);
      if (result.cacheable) writeCachedResult(`${cachePrefix}${key}`, result.allowed);
    });

    return { status: 'resolved', allowedResourceKeys: allowed, deniedResourceKeys: denied };
  }, [cachePrefix, context]);

  React.useEffect(() => {
    let cancelled = false;
    const currentWebUrl = context?.pageContext.web.absoluteUrl ?? window.location.origin;
    const resources = collectWorkspaceMenuTopLevelResources(config, currentWebUrl);
    setBranchStates(new Map<string, IWorkspaceMenuResourceAccessState>());
    inFlightRef.current.clear();

    if (resources.length === 0) {
      setTopLevelState(EMPTY_RESOLVED_STATE);
      return () => { cancelled = true; };
    }

    setTopLevelState({ status: 'resolving', allowedResourceKeys: new Set(), deniedResourceKeys: new Set() });
    resolveResources(resources).then((state) => {
      if (!cancelled) setTopLevelState(state);
    }).catch((error) => {
      console.warn('SharePointMegaMenu: failed to resolve top-level resource access.', error);
      if (!cancelled) setTopLevelState({ status: 'failed', allowedResourceKeys: new Set(), deniedResourceKeys: new Set() });
    });

    return () => { cancelled = true; };
  }, [config, context, resolveResources]);

  const resolveBranch = React.useCallback(async (item: IWorkspaceMenuItemConfig): Promise<void> => {
    const existing = branchStatesRef.current.get(item.key);
    if (existing?.status === 'resolved' || existing?.status === 'resolving') return;

    const currentWebUrl = context?.pageContext.web.absoluteUrl ?? window.location.origin;
    const resources = collectWorkspaceMenuBranchResources(item, currentWebUrl);
    if (resources.length === 0) {
      setBranchStates((current) => new Map(current).set(item.key, EMPTY_RESOLVED_STATE));
      return;
    }

    setBranchStates((current) => new Map(current).set(item.key, {
      status: 'resolving',
      allowedResourceKeys: new Set(),
      deniedResourceKeys: new Set(),
    }));

    let request = inFlightRef.current.get(item.key);
    if (!request) {
      request = resolveResources(resources);
      inFlightRef.current.set(item.key, request);
    }

    try {
      const state = await request;
      setBranchStates((current) => new Map(current).set(item.key, state));
    } catch (error) {
      console.warn(`SharePointMegaMenu: failed to resolve branch "${item.key}".`, error);
      setBranchStates((current) => new Map(current).set(item.key, {
        status: 'failed',
        allowedResourceKeys: new Set(),
        deniedResourceKeys: new Set(),
      }));
    } finally {
      inFlightRef.current.delete(item.key);
    }
  }, [context, resolveResources]);

  return { topLevelState, branchStates, resolveBranch };
};