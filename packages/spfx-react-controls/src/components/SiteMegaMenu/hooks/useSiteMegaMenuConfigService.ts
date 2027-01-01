// Copy-first port of the source useSharePointMegaMenuConfigService.ts
// (sharepoint-mega-menu@95de470e src/components/SharePointMegaMenu/).
// Adaptations (no semantic change): import paths retargeted to this library's
// SiteMegaMenu layout; inline interfaces extracted to one-file-per-interface
// models; hook/error/type names SharePointMegaMenu* -> SiteMegaMenu* where
// they name this port; `context` typed as BaseComponentContext (the source
// implementation only used BaseComponentContext members even though its
// options declared ApplicationCustomizerContext).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import {
  SPHttpClient,
} from '@microsoft/sp-http';
import type {
  ISPHttpClientOptions,
  MSGraphClientV3,
  SPHttpClientResponse,
} from '@microsoft/sp-http';
import type { ICachedAudienceMembership } from '../models/ICachedAudienceMembership';
import type { ICachedWorkspaceMenuConfig } from '../models/ICachedWorkspaceMenuConfig';
import type { ICheckMemberGroupsResponse } from '../models/ICheckMemberGroupsResponse';
import type { IDirectoryRoleMembershipResponse } from '../models/IDirectoryRoleMembershipResponse';
import type { IGraphClientCacheEntry } from '../models/IGraphClientCacheEntry';
import type { ISiteMegaMenuAuthorizationDecision } from '../models/ISiteMegaMenuAuthorizationDecision';
import type { ISiteMegaMenuAuthorizationGeneration } from '../models/ISiteMegaMenuAuthorizationGeneration';
import type { ISiteMegaMenuAuthorizationScope } from '../models/ISiteMegaMenuAuthorizationScope';
import type { ISiteMegaMenuConfigSnapshot } from '../models/ISiteMegaMenuConfigSnapshot';
import type { IPermissionCacheEntry } from '../models/IPermissionCacheEntry';
import type { ISharePointWebPermissionsPayload } from '../utils/workspaceMenuSitePermissions';
import type { IPermissionCheckResult } from '../models/IPermissionCheckResult';
import type { ISharePointListRestItem } from '../models/ISharePointListRestItem';
import type { ISharePointMegaMenuConfigFile } from '../models/ISharePointMegaMenuConfigFile';
import type { ISharePointMegaMenuReadOnlyResult } from '../models/ISharePointMegaMenuReadOnlyResult';
import type { ISharePointStorageLibrary } from '../models/ISharePointStorageLibrary';
import type { IUseSiteMegaMenuConfigServiceOptions } from '../models/IUseSiteMegaMenuConfigServiceOptions';
import type { IUseSiteMegaMenuConfigServiceResult } from '../models/IUseSiteMegaMenuConfigServiceResult';
import type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuStorageTarget } from '../models/IWorkspaceMenuStorageTarget';
import type { SharePointMegaMenuSaveState } from '../models/SharePointMegaMenuSaveState';
import {
  SHAREPOINT_MEGA_MENU_FOLDER_NAME,
  WORKSPACE_CONFIG_SCHEMA_VERSION,
} from '../SiteMegaMenu.constants';
import {
  accessTokenHasTenantAdministratorRole,
  canManageWorkspaceMenu,
  hasConfiguredEditorGroupMembership,
  hasTenantAdministratorRoleTemplateId,
} from '../utils/workspaceMenuAuthorization';
import { resolveWorkspaceMenuStorageTarget } from '../utils/workspaceMenuStorageTarget';
import { hasWebManagePermissions } from '../utils/workspaceMenuSitePermissions';
import { assertWorkspaceMenuConfigUrlsAreSafe } from '../utils/workspaceMenuUrlValidation';
import {
  collectWorkspaceMenuAudienceGroupIds,
} from '../utils/workspaceMenuAudience';
import { useStableConfigurationEditorGroupIds } from './useStableConfigurationEditorGroupIds';
export type {
  IUseSiteMegaMenuConfigServiceOptions,
} from '../models/IUseSiteMegaMenuConfigServiceOptions';
export type {
  IUseSiteMegaMenuConfigServiceResult,
} from '../models/IUseSiteMegaMenuConfigServiceResult';
export type { SharePointMegaMenuSaveState } from '../models/SharePointMegaMenuSaveState';

class SiteMegaMenuRequestError extends Error {
  public readonly status: number;

  public constructor(status: number, message: string) {
    super(message);
    this.name = 'SiteMegaMenuRequestError';
    this.status = status;
  }
}

// SM2A security hardening (no source counterpart): internal marker used to
// reject queued saves and post-write callbacks whose authorization scope was
// superseded before they ran. It never mutates save/config/audience state.
class SiteMegaMenuStaleScopeError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'SiteMegaMenuStaleScopeError';
  }
}

// SM2A final lifecycle hardening (deviation from source): every SharePoint
// mutation checks its guard immediately before the HTTP request, because a
// scope check made before entering an async helper is not sufficient once
// that helper awaits another request.
const assertMutationAllowed = (isMutationAllowed: () => boolean): void => {
  if (!isMutationAllowed()) {
    throw new SiteMegaMenuStaleScopeError(
      'The authorization scope changed before the SharePoint mutation could run; the request was skipped.',
    );
  }
};

const DOCUMENT_LIBRARY_BASE_TEMPLATE = 101;
const MICROSOFT_GRAPH_RESOURCE_ENDPOINT = 'https://graph.microsoft.com';
const APP_CATALOG_PATH = '/sites/appcatalog';
const CONFIG_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const AUDIENCE_CACHE_TTL_MS = 5 * 60 * 1000;
const GROUP_MEMBERSHIP_BATCH_SIZE = 20;
const SHAREPOINT_HEADERS: Record<string, string> = {
  Accept: 'application/json;odata=nometadata',
};
const SHAREPOINT_JSON_HEADERS: Record<string, string> = {
  ...SHAREPOINT_HEADERS,
  'Content-Type': 'application/json;odata=nometadata;charset=utf-8',
};
const EMPTY_AUDIENCE_MEMBERSHIP: IWorkspaceMenuAudienceMembership = {
  status: 'not-required',
  groupIds: [],
};

const resolveFallbackAppCatalogUrl = (context: BaseComponentContext): string => {
  const siteUrl = context.pageContext.site.absoluteUrl;
  try {
    return `${new URL(siteUrl).origin}${APP_CATALOG_PATH}`;
  } catch {
    return `${siteUrl.split('/sites/')[0]}${APP_CATALOG_PATH}`;
  }
};

const createAppCatalogCacheKey = (context: BaseComponentContext): string => {
  const tenantId = String(context.pageContext.legacyPageContext?.aadTenantId ?? '').trim();
  return `spteck-mega-menu-app-catalog:${tenantId || context.pageContext.site.absoluteUrl}`;
};

const readCachedAppCatalogUrl = (context: BaseComponentContext): string | undefined => {
  try {
    return window.localStorage.getItem(createAppCatalogCacheKey(context))?.trim() || undefined;
  } catch {
    return undefined;
  }
};

const writeCachedAppCatalogUrl = (context: BaseComponentContext, appCatalogUrl: string): void => {
  try {
    window.localStorage.setItem(createAppCatalogCacheKey(context), appCatalogUrl);
  } catch {
    // Storage availability must not prevent remote configuration loading.
  }
};

// SM5-R: the configuration cache is isolated by scope storage identity
// (scope + storage web + file name) and user, so tenant/site/local targets
// never share a cached configuration. The 24h TTL is unchanged.
const createConfigCacheKey = (
  context: BaseComponentContext,
  storageTarget: Pick<IWorkspaceMenuStorageTarget, 'identityKey'>,
): string => {
  const loginName = context.pageContext.user?.loginName ?? context.pageContext.user?.email ?? 'anonymous';
  return `spteck-mega-menu-config:${storageTarget.identityKey}:${loginName.toLocaleLowerCase()}`;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readCachedConfig = (
  context: BaseComponentContext,
  storageTarget: Pick<IWorkspaceMenuStorageTarget, 'identityKey'>,
): IWorkspaceMenuConfig | undefined => {
  try {
    const cacheKey = createConfigCacheKey(context, storageTarget);
    const raw = window.localStorage.getItem(cacheKey);
    if (!raw) return undefined;
    const cached = JSON.parse(raw) as ICachedWorkspaceMenuConfig;
    if (
      !isRecord(cached.config)
      || !Array.isArray(cached.config.items)
      || typeof cached.cachedAt !== 'number'
      || Date.now() - cached.cachedAt > CONFIG_CACHE_TTL_MS
    ) {
      window.localStorage.removeItem(cacheKey);
      return undefined;
    }
    return cached.config;
  } catch {
    return undefined;
  }
};

const writeCachedConfig = (
  context: BaseComponentContext,
  storageTarget: Pick<IWorkspaceMenuStorageTarget, 'identityKey'>,
  config: IWorkspaceMenuConfig,
): void => {
  try {
    const cached: ICachedWorkspaceMenuConfig = { cachedAt: Date.now(), config };
    window.localStorage.setItem(createConfigCacheKey(context, storageTarget), JSON.stringify(cached));
  } catch {
    // The network result remains authoritative when storage is unavailable.
  }
};

const removeCachedConfig = (
  context: BaseComponentContext,
  storageTarget: Pick<IWorkspaceMenuStorageTarget, 'identityKey'>,
): void => {
  try {
    window.localStorage.removeItem(createConfigCacheKey(context, storageTarget));
  } catch {
    // A stale cache cannot be removed when storage is unavailable.
  }
};

const createAudienceCacheKey = (context: BaseComponentContext, groupIds: readonly string[]): string => {
  const loginName = context.pageContext.user?.loginName ?? context.pageContext.user?.email ?? 'anonymous';
  const normalizedGroups = groupIds.map((groupId) => groupId.trim().toLocaleLowerCase()).sort().join(',');
  return `spteck-mega-menu-audience:${loginName.toLocaleLowerCase()}:${normalizedGroups}`;
};

const readCachedAudienceMembership = (
  context: BaseComponentContext,
  groupIds: readonly string[],
): IWorkspaceMenuAudienceMembership | undefined => {
  try {
    const raw = window.sessionStorage.getItem(createAudienceCacheKey(context, groupIds));
    if (!raw) return undefined;
    const cached = JSON.parse(raw) as ICachedAudienceMembership;
    if (cached.expiresAt <= Date.now()) return undefined;
    return { status: 'resolved', groupIds: cached.groupIds };
  } catch {
    return undefined;
  }
};

const writeCachedAudienceMembership = (
  context: BaseComponentContext,
  requestedGroupIds: readonly string[],
  memberGroupIds: string[],
): void => {
  try {
    const cached: ICachedAudienceMembership = {
      expiresAt: Date.now() + AUDIENCE_CACHE_TTL_MS,
      groupIds: memberGroupIds,
    };
    window.sessionStorage.setItem(
      createAudienceCacheKey(context, requestedGroupIds),
      JSON.stringify(cached),
    );
  } catch {
    // Audience targeting remains fail closed when storage is unavailable.
  }
};

const createInitialAudienceMembership = (
  context: BaseComponentContext,
  config?: IWorkspaceMenuConfig,
): IWorkspaceMenuAudienceMembership => {
  const groupIds = collectWorkspaceMenuAudienceGroupIds(config);
  if (groupIds.length === 0) return EMPTY_AUDIENCE_MEMBERSHIP;
  return readCachedAudienceMembership(context, groupIds) ?? { status: 'resolving', groupIds: [] };
};

const escapeODataString = (value: string): string => value.replace(/'/g, "''");

const normalizeGroupIds = (groupIds: readonly string[]): string[] => Array.from(
  new Map(
    groupIds
      .map((groupId) => groupId.trim())
      .filter(Boolean)
      .map((groupId) => [groupId.toLocaleLowerCase(), groupId]),
  ).values(),
);

const getStatusCode = (error: unknown): number | undefined => {
  if (error instanceof SiteMegaMenuRequestError) return error.status;
  if (!isRecord(error)) return undefined;
  const status = error.status;
  return typeof status === 'number' ? status : undefined;
};

const isNotFoundError = (error: unknown): boolean => getStatusCode(error) === 404;

const getErrorText = async (response: SPHttpClientResponse): Promise<string> => {
  try {
    return await response.text();
  } catch {
    return response.statusText;
  }
};

const getSharePointJson = async <T>(
  context: BaseComponentContext,
  url: string,
  options?: ISPHttpClientOptions,
): Promise<T> => {
  const response = await context.spHttpClient.get(
    url,
    SPHttpClient.configurations.v1,
    { headers: SHAREPOINT_HEADERS, ...options },
  );

  if (!response.ok) {
    throw new SiteMegaMenuRequestError(
      response.status,
      `SharePoint request failed (${response.status}): ${await getErrorText(response)}`,
    );
  }

  return response.json() as Promise<T>;
};

const postSharePoint = async (
  context: BaseComponentContext,
  url: string,
  body: string,
  options?: ISPHttpClientOptions,
): Promise<SPHttpClientResponse> => {
  const response = await context.spHttpClient.post(
    url,
    SPHttpClient.configurations.v1,
    { headers: SHAREPOINT_JSON_HEADERS, body, ...options },
  );

  if (!response.ok) {
    throw new SiteMegaMenuRequestError(
      response.status,
      `SharePoint request failed (${response.status}): ${await getErrorText(response)}`,
    );
  }

  return response;
};

const joinServerRelativePath = (folderPath: string, fileName: string): string =>
  `${folderPath.replace(/\/$/, '')}/${fileName}`;

const normalizeSharePointLibrary = (
  item: ISharePointListRestItem,
): ISharePointStorageLibrary | undefined => {
  const rootFolderServerRelativeUrl = item.RootFolder?.ServerRelativeUrl;
  if (!item.Id || !rootFolderServerRelativeUrl) return undefined;

  return {
    id: item.Id,
    rootFolderServerRelativeUrl,
    hidden: item.Hidden === true,
  };
};

const fetchSharePointWorkspaceLibrary = async (
  context: BaseComponentContext,
  rootWebUrl: string,
): Promise<ISharePointStorageLibrary | undefined> => {
  const endpoint =
    `${rootWebUrl}/_api/web/lists/GetByTitle('${escapeODataString(SHAREPOINT_MEGA_MENU_FOLDER_NAME)}')` +
    '?$select=Id,Hidden,RootFolder/ServerRelativeUrl&$expand=RootFolder';

  try {
    const item = await getSharePointJson<ISharePointListRestItem>(context, endpoint);
    return normalizeSharePointLibrary(item);
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
};

const setSharePointLibraryHidden = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  libraryId: string,
  isMutationAllowed: () => boolean,
): Promise<void> => {
  assertMutationAllowed(isMutationAllowed);
  await postSharePoint(
    context,
    `${rootWebUrl}/_api/web/lists(guid'${libraryId}')`,
    JSON.stringify({ Hidden: true }),
    {
      headers: {
        ...SHAREPOINT_JSON_HEADERS,
        'IF-MATCH': '*',
        'X-HTTP-Method': 'MERGE',
      },
    },
  );
};

const createSharePointWorkspaceLibrary = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  isMutationAllowed: () => boolean,
): Promise<void> => {
  assertMutationAllowed(isMutationAllowed);
  await postSharePoint(
    context,
    `${rootWebUrl}/_api/web/lists`,
    JSON.stringify({
      Title: SHAREPOINT_MEGA_MENU_FOLDER_NAME,
      BaseTemplate: DOCUMENT_LIBRARY_BASE_TEMPLATE,
      Hidden: true,
      Description: 'Workspace configuration files.',
    }),
  );
};

const ensureSharePointWorkspaceLibrary = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  isMutationAllowed: () => boolean,
): Promise<ISharePointStorageLibrary> => {
  const existing = await fetchSharePointWorkspaceLibrary(context, rootWebUrl);

  if (existing) {
    if (!existing.hidden) {
      await setSharePointLibraryHidden(context, rootWebUrl, existing.id, isMutationAllowed);
    }
    return existing;
  }

  try {
    await createSharePointWorkspaceLibrary(context, rootWebUrl, isMutationAllowed);
  } catch (error) {
    if (getStatusCode(error) !== 400) throw error;
  }

  const created = await fetchSharePointWorkspaceLibrary(context, rootWebUrl);
  if (!created) {
    throw new Error('Failed to provision the hidden workspace document library.');
  }

  if (!created.hidden) {
    await setSharePointLibraryHidden(context, rootWebUrl, created.id, isMutationAllowed);
  }

  return created;
};

const normalizeConfigFile = (value: unknown): ISharePointMegaMenuConfigFile | undefined => {
  if (!isRecord(value)) return undefined;
  const workspaceMenuConfig = isRecord(value.workspaceMenuConfig)
    ? (value.workspaceMenuConfig as unknown as IWorkspaceMenuConfig)
    : undefined;

  return {
    schemaVersion:
      typeof value.schemaVersion === 'number'
        ? value.schemaVersion
        : WORKSPACE_CONFIG_SCHEMA_VERSION,
    workspaceMenuConfig,
    updatedAt:
      typeof value.updatedAt === 'string'
        ? value.updatedAt
        : new Date(0).toISOString(),
    updatedBy: typeof value.updatedBy === 'string' ? value.updatedBy : '',
  };
};

const readConfigFileAtPath = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  filePath: string,
): Promise<ISharePointMegaMenuConfigFile | undefined> => {
  const endpoint = `${rootWebUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${escapeODataString(filePath)}')/$value`;
  const response = await context.spHttpClient.get(
    endpoint,
    SPHttpClient.configurations.v1,
    { headers: { Accept: 'application/json' } },
  );

  if (response.status === 404) return undefined;

  if (!response.ok) {
    throw new SiteMegaMenuRequestError(
      response.status,
      `SharePoint request failed (${response.status}): ${await getErrorText(response)}`,
    );
  }

  const text = await response.text();
  if (!text.trim()) return undefined;

  return normalizeConfigFile(JSON.parse(text) as unknown);
};

const readConfigFileFromLibrary = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  library: ISharePointStorageLibrary,
  fileName: string,
): Promise<ISharePointMegaMenuConfigFile | undefined> => readConfigFileAtPath(
  context,
  rootWebUrl,
  joinServerRelativePath(library.rootFolderServerRelativeUrl, fileName),
);

const resolveExpectedConfigFilePath = (rootWebUrl: string, fileName: string): string => {
  const rootWebPath = new URL(rootWebUrl).pathname.replace(/\/$/, '');
  return `${rootWebPath}/${SHAREPOINT_MEGA_MENU_FOLDER_NAME}/${fileName}`;
};

/**
 * Fast, read-only config lookup. Never creates or un-hides the workspace
 * library, so - unlike readSharePointMegaMenuConfig - it doesn't need to know
 * whether the current user can manage the menu first. This lets it run in
 * parallel with the tenant-admin/group-membership permission checks instead
 * of waiting on them.
 */
const readSharePointMegaMenuConfigReadOnly = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  fileName: string,
): Promise<ISharePointMegaMenuReadOnlyResult> => {
  const expectedFilePath = resolveExpectedConfigFilePath(rootWebUrl, fileName);
  const directConfigFile = await readConfigFileAtPath(context, rootWebUrl, expectedFilePath);
  if (directConfigFile) return { configFile: directConfigFile, libraryExists: true };

  const library = await fetchSharePointWorkspaceLibrary(context, rootWebUrl);
  if (!library) return { libraryExists: false };

  const expectedLibraryPath = expectedFilePath.slice(0, -(`/${fileName}`.length));
  const configFile = library.rootFolderServerRelativeUrl.toLocaleLowerCase() === expectedLibraryPath.toLocaleLowerCase()
    ? undefined
    : await readConfigFileFromLibrary(context, rootWebUrl, library, fileName);
  return { library, configFile, libraryExists: true };
};

const readSharePointMegaMenuConfig = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  fileName: string,
  canEnsureLibrary: boolean,
  isMutationAllowed: () => boolean,
): Promise<ISharePointMegaMenuConfigFile | undefined> => {
  const library = canEnsureLibrary
    ? await ensureSharePointWorkspaceLibrary(context, rootWebUrl, isMutationAllowed)
    : await fetchSharePointWorkspaceLibrary(context, rootWebUrl);

  if (!library) return undefined;

  return readConfigFileFromLibrary(context, rootWebUrl, library, fileName);
};

const writeSharePointMegaMenuConfig = async (
  context: BaseComponentContext,
  rootWebUrl: string,
  fileName: string,
  config: ISharePointMegaMenuConfigFile,
  isMutationAllowed: () => boolean,
): Promise<void> => {
  const library = await ensureSharePointWorkspaceLibrary(context, rootWebUrl, isMutationAllowed);
  const endpoint = `${rootWebUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${escapeODataString(
    library.rootFolderServerRelativeUrl,
  )}')/Files/addUsingPath(DecodedUrl='${escapeODataString(fileName)}',Overwrite=true)`;

  // SM2A final lifecycle hardening (deviation from source): the guard runs
  // again after the provisioning await, immediately before this write.
  assertMutationAllowed(isMutationAllowed);
  await postSharePoint(context, endpoint, JSON.stringify(config), {
    headers: {
      ...SHAREPOINT_JSON_HEADERS,
      'Content-Type': 'application/json;charset=utf-8',
    },
  });
};

const getUpdatedBy = (context: BaseComponentContext): string => {
  const user = context.pageContext?.user;
  return user?.email ?? user?.loginName ?? user?.displayName ?? '';
};

const createConfigFile = (
  context: BaseComponentContext,
  workspaceMenuConfig: IWorkspaceMenuConfig,
): ISharePointMegaMenuConfigFile => ({
  schemaVersion: WORKSPACE_CONFIG_SCHEMA_VERSION,
  workspaceMenuConfig,
  updatedAt: new Date().toISOString(),
  updatedBy: getUpdatedBy(context),
});

// Tenant-admin role and configured-editor-group membership essentially never
// change mid-session. The Top placeholder re-renders on every SPA navigation
// (`navigatedEvent`/`changedEvent`), which used to re-run both Graph calls on
// every single page. Caching them for a few minutes removes that repeated
// cost without meaningfully risking stale "can manage" state - and any write
// operation is still enforced server-side regardless of this client cache.
const PERMISSION_CACHE_TTL_MS = 5 * 60 * 1000;
const permissionCache = new Map<string, IPermissionCacheEntry>();

const readCachedPermissions = (cacheKey: string): IPermissionCacheEntry | undefined => {
  const memoryEntry = permissionCache.get(cacheKey);
  if (memoryEntry && memoryEntry.expiresAt > Date.now()) return memoryEntry;

  try {
    const raw = window.sessionStorage.getItem(`spteck-mega-menu-permissions:${cacheKey}`);
    if (!raw) return undefined;
    const entry = JSON.parse(raw) as IPermissionCacheEntry;
    if (entry.expiresAt <= Date.now()) return undefined;
    permissionCache.set(cacheKey, entry);
    return entry;
  } catch {
    return undefined;
  }
};

const writeCachedPermissions = (cacheKey: string, entry: IPermissionCacheEntry): void => {
  permissionCache.set(cacheKey, entry);
  try {
    window.sessionStorage.setItem(`spteck-mega-menu-permissions:${cacheKey}`, JSON.stringify(entry));
  } catch {
    // Permission checks continue to work without browser storage.
  }
};

export const useSiteMegaMenuConfigService = ({
  context,
  configurationEditorsGroupIds = [],
  scope,
  configurationId,
}: IUseSiteMegaMenuConfigServiceOptions): IUseSiteMegaMenuConfigServiceResult => {
  const normalizedConfigurationEditorsGroupIds = useStableConfigurationEditorGroupIds(
    configurationEditorsGroupIds,
  );
  // SM5-R: the App Catalog is only discovered and only used as storage web
  // for the tenant scope; site/local scopes store on the current site web.
  const activeScope = scope ?? 'tenant';
  const initialAppCatalogUrlRef = useRef(
    activeScope === 'tenant'
      ? readCachedAppCatalogUrl(context) ?? resolveFallbackAppCatalogUrl(context)
      : '',
  );
  const [appCatalogUrl, setAppCatalogUrl] = useState(initialAppCatalogUrlRef.current);
  // SM5-R storage-target resolver: determines the storage web URL, library
  // name, configuration file name and scope identity for every read/write and
  // cache operation. An unresolvable local identity (missing/invalid
  // configurationId or unavailable manifest component ID) yields null: the
  // hook then issues NO storage requests and fails closed, and the public
  // control surfaces the localized error before mounting this hook.
  const storageTarget = useMemo<IWorkspaceMenuStorageTarget | null>(() => {
    // SM5-R review fix: the tenant scope never resolves a storage target
    // before the current tenant's cached/fallback App Catalog URL is set.
    // Only reachable transiently when switching from a site/local scope into
    // tenant scope (the mount-time default already seeds the URL); the
    // scope-switch effect below resolves it in the same commit, and until
    // then the hook fails closed with no storage request.
    if (activeScope === 'tenant' && !appCatalogUrl) return null;
    try {
      return resolveWorkspaceMenuStorageTarget({
        context,
        scope: activeScope,
        configurationId,
        tenantWebUrl: appCatalogUrl,
      });
    } catch {
      return null;
    }
    // configurationId is a primitive; appCatalogUrl is the active tenant
    // catalog (empty for site/local scopes, where it is not used).
  }, [context, activeScope, configurationId, appCatalogUrl]);
  // SM2B hardening: render-phase mirror of the ACTIVE App Catalog URL, so the
  // stable audience-snapshot writer below always stamps snapshots with the
  // current catalog without participating in effect/callback dependency
  // identities.
  const appCatalogUrlRef = useRef(appCatalogUrl);
  appCatalogUrlRef.current = appCatalogUrl;
  // SM2A generation-bound authorization (deviation from source): every
  // authorization scope owns a unique generation record, installed during
  // render. The load effect never retires it (the record is replaced on the
  // next scope-change render) and the unmount effect retires it permanently
  // with a sentinel, so A -> B -> A transitions never re-validate scope-A
  // work. The ACTIVE App Catalog URL is part of the identity: when
  // asynchronous discovery replaces the fallback catalog, a fresh record is
  // installed during render, so retained callbacks, queued saves and pending
  // mutation guards bound to the obsolete catalog generation are invalidated
  // immediately while authorization for the new catalog is pending. Mutating
  // the ref during render is safe because a new record is only created when
  // the scope actually changed, which is idempotent across re-renders and
  // strict-mode double renders.
  const authorizationGenerationRef = useRef<ISiteMegaMenuAuthorizationGeneration>({
    context,
    editorsKey: normalizedConfigurationEditorsGroupIds.join(','),
    catalogUrl: initialAppCatalogUrlRef.current,
    storageKey: storageTarget?.identityKey ?? 'unresolved',
  });
  if (
    authorizationGenerationRef.current.context !== context
    || authorizationGenerationRef.current.editorsKey !== normalizedConfigurationEditorsGroupIds.join(',')
    || authorizationGenerationRef.current.storageKey !== (storageTarget?.identityKey ?? 'unresolved')
  ) {
    authorizationGenerationRef.current = {
      context,
      editorsKey: normalizedConfigurationEditorsGroupIds.join(','),
      catalogUrl: appCatalogUrl,
      storageKey: storageTarget?.identityKey ?? 'unresolved',
    };
  }
  const initialConfigRef = useRef(
    storageTarget ? readCachedConfig(context, storageTarget) : undefined,
  );
  // SM2A generation-bound authorization (deviation from source): configuration
  // is stored as a snapshot bound to the generation and App Catalog it was
  // loaded or saved under. The exposed configuration is derived: it is only
  // non-undefined while the snapshot matches the CURRENT generation and
  // catalog, so the first render after a context transition never exposes the
  // previous generation's configuration.
  const [configSnapshot, setConfigSnapshot] = useState<ISiteMegaMenuConfigSnapshot | null>(
    initialConfigRef.current
      ? {
        generation: authorizationGenerationRef.current,
        catalogUrl: appCatalogUrl,
        config: initialConfigRef.current,
      }
      : null,
  );
  // SM5-R: snapshots and decisions are bound to the storage identity, so a
  // scope/configurationId change (which installs a fresh generation) can never
  // expose the previous target's configuration, authorization or audience.
  const config = configSnapshot !== null
    && configSnapshot.generation === authorizationGenerationRef.current
    && storageTarget !== null
    && configSnapshot.generation.storageKey === storageTarget.identityKey
    ? configSnapshot.config
    : undefined;
  // SM2B first-committed-render hardening (deviation from source): the
  // audience membership is stored as a snapshot bound to the generation and
  // App Catalog it was resolved under, and the exposed value is derived —
  // exactly like the configuration snapshot above. The first render after an
  // identity transition therefore fails closed
  // ('not-required', which hides every audience-targeted item) instead of
  // exposing the previous identity's cached 'resolved' membership, and a
  // superseded generation's membership can never surface for the new one.
  const [audienceSnapshot, setAudienceSnapshot] = useState<{
    generation: ISiteMegaMenuAuthorizationGeneration;
    catalogUrl: string;
    membership: IWorkspaceMenuAudienceMembership;
  }>({
    generation: authorizationGenerationRef.current,
    catalogUrl: appCatalogUrl,
    membership: createInitialAudienceMembership(context, initialConfigRef.current),
  });
  const setAudienceMembership = useCallback((membership: IWorkspaceMenuAudienceMembership): void => {
    setAudienceSnapshot({
      generation: authorizationGenerationRef.current,
      catalogUrl: appCatalogUrlRef.current,
      membership,
    });
  }, []);
  const audienceMembership = audienceSnapshot.generation === authorizationGenerationRef.current
    && storageTarget !== null
    && audienceSnapshot.generation.storageKey === storageTarget.identityKey
    ? audienceSnapshot.membership
    : EMPTY_AUDIENCE_MEMBERSHIP;
  // SM2A generation-bound authorization (deviation from source): canManageMenu
  // is no longer an unscoped boolean reset asynchronously through an effect.
  // It is derived from an explicit decision bound to the generation, context
  // and active App Catalog it was made under (state drives re-renders) and a
  // mirrored ref lets persistConfig and the mutation guards verify the
  // CURRENT decision at call time. The first render after a context
  // transition therefore fails closed even before any effect runs.
  const [authorizationDecision, setAuthorizationDecisionState] =
    useState<ISiteMegaMenuAuthorizationDecision | null>(null);
  const authorizationDecisionRef = useRef<ISiteMegaMenuAuthorizationDecision | null>(null);
  const applyAuthorizationDecision = useCallback(
    (decision: ISiteMegaMenuAuthorizationDecision | null): void => {
      authorizationDecisionRef.current = decision;
      setAuthorizationDecisionState(decision);
    },
    [],
  );
  const canManageMenu = authorizationDecision !== null
    && authorizationDecision.generation === authorizationGenerationRef.current
    && storageTarget !== null
    && authorizationDecision.generation.storageKey === storageTarget.identityKey
    && authorizationDecision.canManageMenu;
  const [isLoading, setIsLoading] = useState(!initialConfigRef.current);
  const [saveState, setSaveState] = useState<SharePointMegaMenuSaveState>('idle');
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const configRef = useRef<IWorkspaceMenuConfig | undefined>(initialConfigRef.current);
  const loadRequestIdRef = useRef(0);
  const localMutationRevisionRef = useRef(0);
  // SM2A final lifecycle hardening (no source counterpart): a monotonically
  // increasing authorization epoch, bumped on every scope change and on
  // unmount. Work captured under an epoch stays invalid forever, so an
  // A -> B -> A context transition never re-validates scope-A requests and
  // unmounting rejects every queued save/callback.
  const authorizationEpochRef = useRef(0);
  // SM2A final lifecycle hardening (deviation from source): the source kept
  // the previous tenant's cached/fallback App Catalog URL in state across
  // context transitions. The active tenant key is tracked so the catalog URL
  // is re-derived from the new tenant's own cache/fallback on transition.
  const activeTenantKeyRef = useRef(
    String(context.pageContext?.legacyPageContext?.aadTenantId ?? '').trim()
    || context.pageContext.site.absoluteUrl,
  );
  // SM2A security hardening (deviation from source): the source cached the
  // Graph client promise in a bare ref that survived SPFx context transitions.
  // The cache entry now records the context and user/tenant identity so the
  // client is only reused while all of them are unchanged.
  const graphClientCacheRef = useRef<IGraphClientCacheEntry | null>(null);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // SM2A final lifecycle hardening (no source counterpart): unmounting bumps
  // the authorization epoch and retires the active authorization generation,
  // so queued saves, pre-HTTP mutation guards and post-write callbacks
  // captured before unmount can never run afterwards — including callbacks
  // retained across the unmount.
  useEffect(() => () => {
    authorizationEpochRef.current += 1;
    authorizationGenerationRef.current = { context: null, editorsKey: '', catalogUrl: '', storageKey: '' };
    authorizationDecisionRef.current = null;
  }, []);

  // SM5-R: the Tenant App Catalog is only discovered for the tenant scope;
  // site/local scopes never touch the catalog.
  useEffect(() => {
    if (activeScope !== 'tenant') return undefined;
    let cancelled = false;
    const endpoint = `${context.pageContext.site.absoluteUrl}/_api/SP_TenantSettings_Current`;

    context.spHttpClient.get(endpoint, SPHttpClient.configurations.v1)
      .then(async (response) => response.ok ? response.json() as Promise<{ CorporateCatalogUrl?: string }> : undefined)
      .then((settings) => {
        const discoveredUrl = settings?.CorporateCatalogUrl?.trim();
        if (!discoveredUrl || cancelled) return;
        writeCachedAppCatalogUrl(context, discoveredUrl);
        setAppCatalogUrl(discoveredUrl);
      })
      .catch((error) => {
        console.warn('SharePointMegaMenu: app catalog discovery failed; using the cached or default URL.', error);
      });

    return () => {
      cancelled = true;
    };
  }, [activeScope, context]);

  // SM5-R review fix: when the active scope switches INTO tenant scope from
  // a site/local scope, resolve the CURRENT tenant's cached or fallback App
  // Catalog URL before any configuration read or write — even when App
  // Catalog discovery fails or is still pending. The mount-time default only
  // seeds the URL when the hook first mounts in tenant scope, so without this
  // the first tenant load after a scope switch would target an empty URL.
  const previousCatalogScopeRef = useRef(activeScope);
  useEffect(() => {
    const previousScope = previousCatalogScopeRef.current;
    previousCatalogScopeRef.current = activeScope;
    if (activeScope !== 'tenant' || previousScope === 'tenant') return;
    const tenantCatalogUrl = readCachedAppCatalogUrl(context) ?? resolveFallbackAppCatalogUrl(context);
    if (tenantCatalogUrl !== appCatalogUrl) {
      setAppCatalogUrl(tenantCatalogUrl);
    }
  }, [activeScope, appCatalogUrl, context]);

  // SM2A security hardening (deviation from source): the load effect keeps
  // this ref in sync with the authorization scope it is running under. Queued
  // saves and post-write callbacks compare their captured scope against it
  // and are skipped when the scope was superseded.
  const activeAuthorizationScopeRef = useRef<ISiteMegaMenuAuthorizationScope>({
    context,
    editorsKey: normalizedConfigurationEditorsGroupIds.join(','),
  });

  const getGraphClient = useCallback(async (): Promise<MSGraphClientV3> => {
    // SM2A security hardening (deviation from source): only reuse the cached
    // client while the SPFx context object and the resolved user/tenant
    // identity are unchanged; otherwise create a client for the active scope.
    const loginName = context.pageContext?.user?.loginName
      ?? context.pageContext?.user?.email
      ?? 'anonymous';
    const tenantId = String(context.pageContext?.legacyPageContext?.aadTenantId ?? '').trim();
    const cached = graphClientCacheRef.current;
    if (
      cached
      && cached.context === context
      && cached.loginName === loginName
      && cached.tenantId === tenantId
    ) {
      return cached.promise;
    }

    const entry: IGraphClientCacheEntry = {
      context,
      loginName,
      tenantId,
      promise: context.msGraphClientFactory.getClient('3'),
    };
    graphClientCacheRef.current = entry;
    return entry.promise;
  }, [context]);

  // SM5-R site/local authorization: one lightweight effective-permissions
  // probe on the current web (approved policy — no additional probes or
  // authorization layers). SharePoint remains the enforcement boundary; a
  // failed or denied probe fails closed (no manage permission).
  const checkCurrentWebManagePermission = useCallback(async (): Promise<boolean> => {
    try {
      const payload = await getSharePointJson<ISharePointWebPermissionsPayload>(
        context,
        `${context.pageContext.web.absoluteUrl}/_api/web?$select=EffectiveBasePermissions`,
      );
      return hasWebManagePermissions(payload);
    } catch (error) {
      console.warn('SiteMegaMenu: failed to resolve current-web manage permission.', error);
      return false;
    }
  }, [context]);

  const checkCurrentUserMembership = useCallback(async (groupIds: readonly string[]): Promise<string[]> => {
    const normalizedGroupIds = normalizeGroupIds(groupIds);
    if (normalizedGroupIds.length === 0) return [];

    const graphClient = await getGraphClient();
    const memberGroupIds: string[] = [];
    for (let index = 0; index < normalizedGroupIds.length; index += GROUP_MEMBERSHIP_BATCH_SIZE) {
      const result = await graphClient
        .api('/me/checkMemberGroups')
        .post({ groupIds: normalizedGroupIds.slice(index, index + GROUP_MEMBERSHIP_BATCH_SIZE) }) as ICheckMemberGroupsResponse;
      memberGroupIds.push(...(result.value ?? []));
    }
    return normalizeGroupIds(memberGroupIds);
  }, [getGraphClient]);

  const checkTenantAdministratorRole = useCallback(async (): Promise<boolean> => {
    try {
      const tokenProvider = await context.aadTokenProviderFactory.getTokenProvider();
      const accessToken = await tokenProvider.getToken(MICROSOFT_GRAPH_RESOURCE_ENDPOINT);

      if (accessTokenHasTenantAdministratorRole(accessToken)) return true;
    } catch {
      // Continue with Microsoft Graph when the token cannot be inspected.
    }

    const graphClient = await getGraphClient();
    const result = await graphClient
      .api('/me/memberOf/microsoft.graph.directoryRole')
      .select('roleTemplateId')
      .get() as IDirectoryRoleMembershipResponse;

    return hasTenantAdministratorRoleTemplateId(
      (result.value ?? []).map(({ roleTemplateId }) => roleTemplateId),
    );
  }, [context, getGraphClient]);

  const checkConfiguredGroupMembership = useCallback(
    async (): Promise<boolean> => {
      if (normalizedConfigurationEditorsGroupIds.length === 0) return false;

      const memberGroupIds = await checkCurrentUserMembership(
        normalizedConfigurationEditorsGroupIds,
      );
      return hasConfiguredEditorGroupMembership(
        normalizedConfigurationEditorsGroupIds,
        memberGroupIds,
      );
    },
    [checkCurrentUserMembership, normalizedConfigurationEditorsGroupIds],
  );

  const resolveAudienceMembership = useCallback(
    async (workspaceMenuConfig?: IWorkspaceMenuConfig): Promise<IWorkspaceMenuAudienceMembership> => {
      const groupIds = collectWorkspaceMenuAudienceGroupIds(workspaceMenuConfig);
      if (groupIds.length === 0) return EMPTY_AUDIENCE_MEMBERSHIP;

      const cachedMembership = readCachedAudienceMembership(context, groupIds);
      if (cachedMembership) return cachedMembership;

      try {
        const memberGroupIds = await checkCurrentUserMembership(groupIds);
        writeCachedAudienceMembership(context, groupIds, memberGroupIds);
        return {
          status: 'resolved',
          groupIds: memberGroupIds,
        };
      } catch (error) {
        console.warn('SharePointMegaMenu: failed to resolve audience group membership.', error);
        return { status: 'failed', groupIds: [] };
      }
    },
    [checkCurrentUserMembership, context],
  );

  useEffect(() => {
    let cancelled = false;

    // SM2A security hardening (deviation from source): when the authorization
    // scope changes (new SPFx context or different editor groups), fail closed
    // immediately. Previous-scope authorization and scope-derived state are
    // never reused while the new scope re-authorizes. On the first run (and
    // while the context/editor scope is stable, e.g. App Catalog discovery
    // re-runs) nothing scope-derived is reset; an App Catalog change is
    // covered by the render-phase generation identity (which includes the
    // active catalog URL) instead, so the previous generation is retired
    // during render, before this effect re-runs.
    const effectScope: ISiteMegaMenuAuthorizationScope = {
      context,
      editorsKey: normalizedConfigurationEditorsGroupIds.join(','),
    };
    const previousScope = activeAuthorizationScopeRef.current;
    const scopeChanged =
      previousScope.context !== effectScope.context
      || previousScope.editorsKey !== effectScope.editorsKey;
    activeAuthorizationScopeRef.current = effectScope;
    if (scopeChanged) {
      // SM2A generation-bound authorization: the render-phase derivation has
      // already failed closed for this render (the previous generation's
      // decision and config snapshot no longer match); clearing them here
      // keeps the retired state from lingering in memory.
      applyAuthorizationDecision(null);
      setSaveState('idle');
      setAudienceMembership(EMPTY_AUDIENCE_MEMBERSHIP);
      setConfigSnapshot(null);
      configRef.current = undefined;
      setIsLoading(true);
      authorizationEpochRef.current += 1;

      // SM2A final lifecycle hardening (deviation from source): the active
      // App Catalog URL is tenant-scoped. When the context switches tenants,
      // the previous tenant's cached/discovered catalog must never serve the
      // new tenant. Re-derive the URL from the new tenant's own cache or
      // fallback; when it differs from the active URL, hand loading over to
      // the state-driven re-run so no request ever targets the old tenant.
      // SM5-R: the App Catalog is tenant-scope storage only; other scopes
      // never re-derive it.
      if (activeScope === 'tenant') {
        const tenantKey = String(context.pageContext?.legacyPageContext?.aadTenantId ?? '').trim()
          || context.pageContext.site.absoluteUrl;
        if (activeTenantKeyRef.current !== tenantKey) {
          activeTenantKeyRef.current = tenantKey;
          const tenantCatalogUrl = readCachedAppCatalogUrl(context) ?? resolveFallbackAppCatalogUrl(context);
          if (tenantCatalogUrl !== appCatalogUrl) {
            setAppCatalogUrl(tenantCatalogUrl);
            return;
          }
        }
      }
    }

    const requestId = ++loadRequestIdRef.current;
    const mutationRevisionAtStart = localMutationRevisionRef.current;
    // SM2A generation-bound authorization: every decision and config
    // snapshot produced by this effect run is bound to the generation it was
    // made under, so a superseded run can never authorize or expose state
    // for the current generation.
    const effectGeneration = authorizationGenerationRef.current;
    // SM5-R: an unresolvable local identity (or a scope whose storage target
    // is not ready) issues NO storage request; the control surfaces the
    // localized error before this hook would render anything.
    if (!storageTarget) {
      setIsLoading(false);
      return () => {
        cancelled = true;
      };
    }
    const effectStorageTarget = storageTarget;
    const effectStorageWebUrl = effectStorageTarget.storageWebUrl;
    const effectFileName = effectStorageTarget.fileName;

    const loadConfig = async (): Promise<void> => {
      const canApplyResult = (): boolean =>
        !cancelled &&
        requestId === loadRequestIdRef.current &&
        mutationRevisionAtStart === localMutationRevisionRef.current &&
        authorizationGenerationRef.current === effectGeneration;

      const cachedConfig = readCachedConfig(context, effectStorageTarget);
      if (cachedConfig && mutationRevisionAtStart === localMutationRevisionRef.current) {
        configRef.current = cachedConfig;
        setConfigSnapshot({ generation: effectGeneration, catalogUrl: effectStorageWebUrl, config: cachedConfig });
        setAudienceMembership(createInitialAudienceMembership(context, cachedConfig));
        setIsLoading(false);
        resolveAudienceMembership(cachedConfig).then((membership) => {
          if (canApplyResult()) setAudienceMembership(membership);
        }).catch((error) => {
          console.warn('SharePointMegaMenu: cached audience membership resolution failed.', error);
        });
      } else if (!configRef.current) {
        setIsLoading(true);
      }

      const loginName = context.pageContext?.user?.loginName ?? '';
      // SM5-R: the permission cache is isolated by scope storage identity
      // (scope + storage web + file name) and user; the 5-minute TTL is
      // unchanged.
      const cacheKey = `${effectStorageTarget.identityKey}|${loginName}|${normalizedConfigurationEditorsGroupIds.join(',')}`;
      const now = Date.now();
      const cachedPermissions = readCachedPermissions(cacheKey);
      const permissionsPromise: Promise<IPermissionCheckResult> =
        cachedPermissions && cachedPermissions.expiresAt > now
          ? Promise.resolve(cachedPermissions)
          // SM5-R approved authorization policy: the tenant-administrator
          // check runs ONLY for the tenant scope. Site/local scopes instead
          // probe the current web's effective ManageWeb permission (one
          // lightweight request); SharePoint enforces actual permissions
          // on every read/write regardless of this client-side gate.
          : Promise.all([
              activeScope === 'tenant'
                ? checkTenantAdministratorRole().catch((error) => {
                    console.warn('SharePointMegaMenu: failed to resolve tenant administrator role.', error);
                    return false;
                  })
                : Promise.resolve(undefined),
              activeScope === 'tenant'
                ? Promise.resolve(false)
                : checkCurrentWebManagePermission(),
              checkConfiguredGroupMembership().catch((error) => {
                console.warn('SharePointMegaMenu: failed to resolve configured editor group membership.', error);
                return false;
              }),
            ]).then(([hasTenantAdministratorRole, hasWebManagePermission, isConfiguredEditorGroupMember]) => {
              const entry: IPermissionCacheEntry = {
                hasTenantAdministratorRole: hasTenantAdministratorRole ?? false,
                isConfiguredEditorGroupMember,
                expiresAt: now + PERMISSION_CACHE_TTL_MS,
                ...(activeScope === 'tenant' ? {} : { hasWebManagePermission: hasWebManagePermission ?? false }),
              };
              writeCachedPermissions(cacheKey, entry);
              return entry;
            });

      const userCanManagePromise = permissionsPromise.then((permissions) => {
        const userCanManage = activeScope === 'tenant'
          ? canManageWorkspaceMenu({
              isTenantAdministrator: permissions.hasTenantAdministratorRole,
              isConfiguredEditorGroupMember: permissions.isConfiguredEditorGroupMember,
            })
          : permissions.hasWebManagePermission === true
            || permissions.isConfiguredEditorGroupMember;
        if (!cancelled) {
          applyAuthorizationDecision({
            generation: effectGeneration,
            catalogUrl: effectStorageWebUrl,
            canManageMenu: userCanManage,
          });
        }
        return userCanManage;
      });

      const applyConfig = (remoteConfig?: ISharePointMegaMenuConfigFile): void => {
        if (!canApplyResult()) return;
        const workspaceMenuConfig = remoteConfig?.workspaceMenuConfig;
        configRef.current = workspaceMenuConfig;
        setConfigSnapshot({ generation: effectGeneration, catalogUrl: effectStorageWebUrl, config: workspaceMenuConfig });
        setAudienceMembership(createInitialAudienceMembership(context, workspaceMenuConfig));
        setSaveState('idle');
        setIsLoading(false);

        if (workspaceMenuConfig) writeCachedConfig(context, effectStorageTarget, workspaceMenuConfig);
        else removeCachedConfig(context, effectStorageTarget);

        resolveAudienceMembership(workspaceMenuConfig).then((membership) => {
          if (canApplyResult()) setAudienceMembership(membership);
        }).catch((error) => {
          console.warn('SharePointMegaMenu: unhandled audience membership error.', error);
        });
      };

      let readOnlyResult: ISharePointMegaMenuReadOnlyResult;
      try {
        readOnlyResult = await readSharePointMegaMenuConfigReadOnly(
          context,
          effectStorageWebUrl,
          effectFileName,
        );
        applyConfig(readOnlyResult.configFile);
      } catch (error) {
        console.error('SharePointMegaMenu: failed to load menu configuration.', error);
        if (!cancelled) setIsLoading(false);
        return;
      }

      const userCanManage = await userCanManagePromise;

      // SM2A security hardening (deviation from source): a canceled or
      // superseded load must never initiate provisioning or re-hide writes,
      // even when the permission check resolves after cancellation.
      if (!canApplyResult()) return;

      if (!readOnlyResult.libraryExists && userCanManage) {
        try {
          // SM2A final lifecycle hardening (deviation from source): the same
          // guard is threaded into every mutation inside the provisioning
          // call, so a cancellation during an awaited request still blocks
          // the next POST.
          applyConfig(await readSharePointMegaMenuConfig(
            context,
            effectStorageWebUrl,
            effectFileName,
            true,
            canApplyResult,
          ));
        } catch (error) {
          console.error('SharePointMegaMenu: failed to provision menu configuration storage.', error);
        }
      } else if (readOnlyResult.library && userCanManage && !readOnlyResult.library.hidden) {
        setSharePointLibraryHidden(context, effectStorageWebUrl, readOnlyResult.library.id, canApplyResult).catch((error) => {
          console.warn('SharePointMegaMenu: failed to re-hide workspace library.', error);
        });
      }
    };

    loadConfig().catch((error) => {
      console.error('SharePointMegaMenu: unhandled configuration load error.', error);
      if (!cancelled) setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeScope,
    appCatalogUrl,
    applyAuthorizationDecision,
    checkConfiguredGroupMembership,
    checkCurrentWebManagePermission,
    checkTenantAdministratorRole,
    context,
    normalizedConfigurationEditorsGroupIds,
    resolveAudienceMembership,
    storageTarget,
  ]);

  // SM2A callback lifecycle fix (deviation from source): bind the callback
  // to the authorization generation it is CREATED under. Reading the
  // generation inside the callback body would capture it at invocation time,
  // letting a retained callback acquire the current generation after an
  // A -> B -> A transition or an unmount.
  const persistConfigGeneration = authorizationGenerationRef.current;
  // SM5-R: the save is bound to the storage target (scope storage web + file
  // name) its generation was created under, so a property change can never
  // redirect a queued or retained save to another scope/configuration.
  const persistConfigStorageTarget = storageTarget;
  const persistConfig = useCallback(
    (updated: IWorkspaceMenuConfig): Promise<void> => {
      if (!canManageMenu || !persistConfigStorageTarget) {
        return Promise.reject(new Error('The shared menu configuration is not available for saving.'));
      }

      assertWorkspaceMenuConfigUrlsAreSafe(updated);

      // SM2A security hardening (deviation from source): capture the
      // authorization scope at call time. Queued writes and post-write
      // callbacks are skipped and rejected when the scope was superseded
      // before they run, so an obsolete context or editor-group set can never
      // write or apply state.
      const saveScope: ISiteMegaMenuAuthorizationScope = {
        context,
        editorsKey: normalizedConfigurationEditorsGroupIds.join(','),
      };
      // SM2A final lifecycle hardening (deviation from source): the captured
      // epoch makes this save permanently obsolete after any scope change or
      // unmount — an A -> B -> A transition that restores the same context
      // object still fails the epoch comparison.
      const saveEpoch = authorizationEpochRef.current;
      const isSaveScopeCurrent = (): boolean =>
        activeAuthorizationScopeRef.current.context === saveScope.context
        && activeAuthorizationScopeRef.current.editorsKey === saveScope.editorsKey
        && authorizationEpochRef.current === saveEpoch
        // SM2A callback lifecycle fix: the callback's creation-time
        // generation must still be the active one. A retained callback fails
        // this comparison after any scope change (including A -> B -> A) and
        // after unmount, before any state, cache or HTTP work is started.
        && authorizationGenerationRef.current === persistConfigGeneration
        // SM2A generation-bound authorization: the CURRENT decision must be
        // an explicit authorization for this exact generation and catalog.
        // Checked through the mirrored ref so queued writes and post-write
        // callbacks verify authorization at run time, not at closure time.
        && authorizationDecisionRef.current !== null
        && authorizationDecisionRef.current.canManageMenu
        && authorizationDecisionRef.current.generation === persistConfigGeneration
        && authorizationDecisionRef.current.generation.storageKey === persistConfigStorageTarget.identityKey;

      if (!isSaveScopeCurrent()) {
        return Promise.reject(new SiteMegaMenuStaleScopeError(
          'The authorization scope changed before the save could start; the save was skipped.',
        ));
      }

      const configFile = createConfigFile(context, updated);
      localMutationRevisionRef.current += 1;
      configRef.current = updated;
      setConfigSnapshot({ generation: persistConfigGeneration, catalogUrl: persistConfigStorageTarget.storageWebUrl, config: updated });
      writeCachedConfig(context, persistConfigStorageTarget, updated);
      setAudienceMembership(createInitialAudienceMembership(context, updated));
      setSaveState('saving');

      const saveRequest = saveQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          if (!isSaveScopeCurrent()) {
            throw new SiteMegaMenuStaleScopeError(
              'The authorization scope changed before the queued save could run; the save was skipped.',
            );
          }

          // SM2A final lifecycle hardening (deviation from source): the same
          // guard is threaded into every mutation inside the write, including
          // after the provisioning await inside writeSharePointMegaMenuConfig.
          return writeSharePointMegaMenuConfig(
            context,
            persistConfigStorageTarget.storageWebUrl,
            persistConfigStorageTarget.fileName,
            configFile,
            isSaveScopeCurrent,
          );
        })
        .then(async () => {
          // Re-assert the successfully persisted snapshot. A slower configuration
          // load that started before this save must never replace it in memory.
          if (!isSaveScopeCurrent()) {
            throw new SiteMegaMenuStaleScopeError(
              'The authorization scope changed before the save result could be applied; the result was discarded.',
            );
          }

          configRef.current = updated;
          setConfigSnapshot({ generation: persistConfigGeneration, catalogUrl: persistConfigStorageTarget.storageWebUrl, config: updated });
          writeCachedConfig(context, persistConfigStorageTarget, updated);
          const membership = await resolveAudienceMembership(updated);
          if (!isSaveScopeCurrent()) {
            throw new SiteMegaMenuStaleScopeError(
              'The authorization scope changed while the save result was being applied; the result was discarded.',
            );
          }

          setAudienceMembership(membership);
          setSaveState('saved');
        })
        .catch((error) => {
          // Obsolete-scope rejections never mutate save/config/audience state.
          if (error instanceof SiteMegaMenuStaleScopeError) throw error;
          if (!isSaveScopeCurrent()) throw error;

          setSaveState('failed');
          console.error('SharePointMegaMenu: failed to save menu configuration.', error);
          throw error;
        });

      saveQueueRef.current = saveRequest;
      return saveRequest;
    },
    [
      canManageMenu,
      context,
      normalizedConfigurationEditorsGroupIds,
      persistConfigGeneration,
      persistConfigStorageTarget,
      resolveAudienceMembership,
    ],
  );

  return {
    config,
    audienceMembership,
    canManageMenu,
    isLoading,
    saveState,
    persistConfig,
  };
};
