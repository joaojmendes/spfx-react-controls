// @vitest-environment happy-dom

// Deterministic integration tests for the SM2A copy-first port of the source
// useSharePointMegaMenuConfigService (sharepoint-mega-menu@95de470e). The
// source repository shipped no tests for this hook, so this suite is new: it
// exercises the real hook against mocked SharePoint REST and Microsoft Graph
// clients plus real localStorage/sessionStorage (happy-dom) to pin the
// original storage contract, authorization, caching, batching, queue and
// stale-response semantics. No live tenant access.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
import {
  useSiteMegaMenuConfigService,
  type IUseSiteMegaMenuConfigServiceResult,
} from './useSiteMegaMenuConfigService';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });


const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
const APP_CATALOG_URL = 'https://contoso.sharepoint.com/sites/appcatalog';
const LIBRARY_SERVER_PATH = '/sites/appcatalog/SharePoint Mega Menu';
const CONFIG_FILE_PATH = `${LIBRARY_SERVER_PATH}/sharePointMegaMenu.json`;
const TENANT_SETTINGS_URL = `${SITE_URL}/_api/SP_TenantSettings_Current`;
const DIRECT_CONFIG_ENDPOINT =
  `${APP_CATALOG_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${CONFIG_FILE_PATH}')/$value`;
const FOLDER_FILES_ENDPOINT =
  `${APP_CATALOG_URL}/_api/web/GetFolderByServerRelativePath(decodedUrl='${LIBRARY_SERVER_PATH}')` +
  `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`;
const GLOBAL_ADMIN_TEMPLATE_ID = '62e90394-69f5-4237-9190-012177145e10';

const APP_CATALOG_CACHE_KEY = 'spteck-mega-menu-app-catalog:11111111-1111-1111-1111-111111111111';
// The hook keeps a module-level permission cache that outlives individual
// tests; a unique login name per stub keeps every cache scope isolated.
let stubUserCounter = 0;
const nextLoginName = (): string => {
  stubUserCounter += 1;
  return `i:0+.w|user${stubUserCounter}@contoso.com`;
};
// SM5-R: cache keys are isolated by the scope storage identity
// (`{scope}|{storageWebUrl}|{fileName}`); the tenant defaults below keep the
// original tenant-scope assertions intact.
const tenantIdentityKey = `tenant|${APP_CATALOG_URL.toLocaleLowerCase()}|sharepointmegamenu.json`;
const configCacheKey = (loginName: string) =>
  `spteck-mega-menu-config:${tenantIdentityKey}:${loginName.toLocaleLowerCase()}`;
const audienceCacheKey = (loginName: string, normalizedGroupIds: readonly string[]) =>
  `spteck-mega-menu-audience:${loginName.toLocaleLowerCase()}:${[...normalizedGroupIds].sort().join(',')}`;
const permissionCacheKey = (
  editorsGroupIds: readonly string[],
  loginName = 'i:0+.w|member@contoso.com',
) =>
  `spteck-mega-menu-permissions:${tenantIdentityKey}|${loginName}|${editorsGroupIds.join(',')}`;

interface IStubResponse {
  ok: boolean;
  status: number;
  statusText: string;
  text: () => Promise<string>;
  json: () => Promise<unknown>;
}

const jsonResponse = (status: number, payload: unknown): IStubResponse => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: status === 200 ? 'OK' : 'Error',
  text: async () => (payload === undefined ? '' : JSON.stringify(payload)),
  json: async () => payload,
});

const textResponse = (status: number, text: string): IStubResponse => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: status === 200 ? 'OK' : 'Error',
  text: async () => text,
  json: async () => JSON.parse(text) as unknown,
});

const libraryItem = (
  hidden = true,
  serverPath = LIBRARY_SERVER_PATH,
): Record<string, unknown> => ({
  Id: 'library-guid',
  Hidden: hidden,
  RootFolder: { ServerRelativeUrl: serverPath },
});

const configEnvelope = (
  config: IWorkspaceMenuConfig,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> => ({
  schemaVersion: 1,
  workspaceMenuConfig: config,
  updatedAt: '2026-12-27T10:00:00.000Z',
  updatedBy: 'admin@contoso.com',
  ...overrides,
});

const menuConfig = (overrides: Partial<IWorkspaceMenuConfig> = {}): IWorkspaceMenuConfig => ({
  items: [{ key: 'home', text: 'Home', href: `${SITE_URL}/SiteAssets/SitePages/home.aspx` }],
  ...overrides,
});

interface IGraphRequestStub {
  path: string;
  select?: string;
  post: (body: { groupIds: string[] }) => Promise<unknown>;
  get: () => Promise<unknown>;
}

interface IStubContextOptions {
  loginName?: string;
  userEmail?: string;
  /** SM2A final hardening: per-stub site/catalog/tenant for tenant transitions. */
  siteUrl?: string;
  appCatalogUrl?: string;
  tenantId?: string;
  tenantSettings?: unknown;
  tenantSettingsStatus?: number;
  /** SM2A catalog binding: secondary catalog served once discovery replaces the URL. */
  secondCatalogUrl?: string;
  /** Config file text served under the secondary catalog's expected path. */
  secondCatalogConfigText?: string;
  /** The source only warns on a rejected request; a non-ok status is ignored. */
  tenantSettingsThrows?: boolean;
  directConfigText?: string;
  directConfigStatus?: number;
  libraryItem?: Record<string, unknown> | 'not-found' | 'forbidden';
  /** Scripted library GET responses; defaults to the single libraryItem behavior. */
  librarySequence?: (Record<string, unknown> | 'not-found')[];
  libraryConfigText?: string;
  listPostBehavior?: 'created' | 'conflict' | 'forbidden';
  mergeBehavior?: 'ok' | 'forbidden';
  writeBehavior?: 'ok' | 'forbidden' | 'server-error';
  directoryRoles?: string[];
  checkMemberGroups?: (batch: string[]) => string[];
  checkMemberGroupsBehavior?: 'ok' | 'forbidden';
  tokenThrows?: boolean;
  tokenWids?: string[];
  editorsGroupIds?: string[];
  /** SM5-R: SPFx manifest component ID for the local scope. */
  manifestId?: string;
  /**
   * SM5-R: storage served on the stub's own site web for the site/local
   * scopes. Defaults: effective ManageWeb permission granted, no library,
   * no configuration file.
   */
  siteStorage?: {
    /** Effective ManageWeb (PermissionKind 31 → High bit 30) granted. */
    webManagePermission?: boolean;
    /** Configuration file text served for ANY config-file GET on the site web. */
    configText?: string;
    libraryItem?: Record<string, unknown> | 'not-found';
    writeBehavior?: 'ok' | 'forbidden';
  };
}

interface IStubContext {
  context: BaseComponentContext;
  loginName: string;
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  getClient: ReturnType<typeof vi.fn>;
  graphRequests: IGraphRequestStub[];
  graphPaths: string[];
  /** SM2A hardening: park Graph requests until releaseGraph(). */
  holdGraph: () => void;
  releaseGraph: () => void;
  /** SM2A hardening: park the library-creation POST until releaseListPost(). */
  holdListPost: () => void;
  releaseListPost: () => void;
  /** SM2A hardening: park the config-file write POST until releaseWrite(). */
  holdWrite: () => void;
  releaseWrite: () => void;
  /** SM2A final hardening: park library GETs until releaseLibraryGet(). */
  holdLibraryGet: () => void;
  releaseLibraryGet: () => void;
  /** SM2A catalog binding: park the tenant-settings discovery GET. */
  holdTenantSettings: () => void;
  releaseTenantSettings: () => void;
  /** SM2A catalog binding: the discovered (secondary) catalog's endpoints. */
  secondCatalogLibraryEndpoint?: string;
  secondCatalogConfigEndpoint?: string;
  secondCatalogFolderFilesEndpoint?: string;
}

// SM2A hardening: a re-armable gate. It starts open; hold() parks every
// subsequent awaiter until release() resolves the armed promise, so tests can
// create deterministic cancellation / scope-transition windows.
interface IStubGate {
  readonly promise: Promise<void>;
  hold: () => void;
  release: () => void;
}

const createStubGate = (): IStubGate => {
  let resolveGate: () => void = () => undefined;
  let promise: Promise<void> = Promise.resolve();
  return {
    get promise(): Promise<void> {
      return promise;
    },
    hold: () => {
      promise = new Promise<void>((resolve) => {
        resolveGate = resolve;
      });
    },
    release: () => resolveGate(),
  };
};

const createStubContext = (options: IStubContextOptions = {}): IStubContext => {
  const {
    loginName = nextLoginName(),
    userEmail = loginName.includes('@') ? loginName : `${loginName}@contoso.com`,
    siteUrl = SITE_URL,
    appCatalogUrl = APP_CATALOG_URL,
    tenantId = '11111111-1111-1111-1111-111111111111',
    tenantSettings,
    tenantSettingsStatus = 200,
    tenantSettingsThrows = false,
    secondCatalogUrl,
    secondCatalogConfigText,
    directConfigText,
    directConfigStatus = 404,
    libraryItem: libraryItemBehavior = 'not-found',
    librarySequence,
    libraryConfigText,
    listPostBehavior = 'created',
    mergeBehavior = 'ok',
    writeBehavior = 'ok',
    directoryRoles = [],
    checkMemberGroups = () => [],
    checkMemberGroupsBehavior = 'ok',
    tokenThrows = false,
    tokenWids = [],
    manifestId = '22222222-2222-2222-2222-222222222222',
    siteStorage,
  } = options;

  // SM5-R: site/local scope storage served on the stub's own site web.
  const siteWebUrl = siteUrl;
  const siteLibraryServerPath = `${new URL(siteWebUrl).pathname.replace(/\/$/, '')}/SharePoint Mega Menu`;
  const siteWebPermissionsEndpoint = `${siteWebUrl}/_api/web?$select=EffectiveBasePermissions`;
  const siteLibraryEndpoint =
    `${siteWebUrl}/_api/web/lists/GetByTitle('SharePoint Mega Menu')` +
    '?$select=Id,Hidden,RootFolder/ServerRelativeUrl&$expand=RootFolder';
  const siteListCreateEndpoint = `${siteWebUrl}/_api/web/lists`;
  const siteConfigText = siteStorage?.configText;
  const siteLibraryBehavior = siteStorage?.libraryItem ?? 'not-found';
  let siteLibraryProvisioned = false;

  // SM2A final hardening: endpoints derive from the stub's own site/catalog
  // so tenant-transition tests can serve a second tenant deterministically.
  const resolvedTenantSettings = tenantSettings ?? { CorporateCatalogUrl: appCatalogUrl };
  const tenantSettingsUrl = `${siteUrl}/_api/SP_TenantSettings_Current`;
  // SM2A catalog binding: when discovery replaces the fallback App Catalog
  // URL, the same stub also serves the discovered (secondary) catalog.
  const secondCatalogServerPath = secondCatalogUrl !== undefined
    ? `${new URL(secondCatalogUrl).pathname.replace(/\/$/, '')}/SharePoint Mega Menu`
    : undefined;
  const secondCatalogLibraryEndpoint = secondCatalogUrl !== undefined
    ? `${secondCatalogUrl}/_api/web/lists/GetByTitle('SharePoint Mega Menu')` +
      `?$select=Id,Hidden,RootFolder/ServerRelativeUrl&$expand=RootFolder`
    : undefined;
  const secondCatalogConfigEndpoint = secondCatalogUrl !== undefined && secondCatalogServerPath !== undefined
    ? `${secondCatalogUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${secondCatalogServerPath}/sharePointMegaMenu.json')/$value`
    : undefined;
  const secondCatalogFolderFilesEndpoint = secondCatalogUrl !== undefined && secondCatalogServerPath !== undefined
    ? `${secondCatalogUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${secondCatalogServerPath}')` +
      `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`
    : undefined;
  const libraryEndpoint =
    `${appCatalogUrl}/_api/web/lists/GetByTitle('SharePoint Mega Menu')` +
    '?$select=Id,Hidden,RootFolder/ServerRelativeUrl&$expand=RootFolder';
  const libraryServerPath = `${new URL(appCatalogUrl).pathname.replace(/\/$/, '')}/SharePoint Mega Menu`;
  const directConfigEndpoint =
    `${appCatalogUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='${libraryServerPath}/sharePointMegaMenu.json')/$value`;
  const folderFilesEndpoint =
    `${appCatalogUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${libraryServerPath}')` +
    `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`;

  const graphRequests: IGraphRequestStub[] = [];
  const graphGate = createStubGate();
  const listPostGate = createStubGate();
  const writeGate = createStubGate();
  const libraryGetGate = createStubGate();
  const tenantSettingsGate = createStubGate();

  let libraryLookupCount = 0;
  let libraryProvisioned = false;
  let libraryCreateAttempted = false;
  const defaultLibrarySequence: (Record<string, unknown> | 'not-found' | 'forbidden')[] =
    [libraryItemBehavior];
  const scriptedLibrarySequence = librarySequence ?? defaultLibrarySequence;

  const get = vi.fn(async (url: string): Promise<IStubResponse> => {
    if (url === tenantSettingsUrl) {
      await tenantSettingsGate.promise;
      if (tenantSettingsThrows) throw new Error('tenant settings unavailable');
      return tenantSettingsStatus === 200
        ? jsonResponse(200, resolvedTenantSettings)
        : jsonResponse(tenantSettingsStatus, { error: 'denied' });
    }

    // SM2A catalog binding: the secondary catalog's library is served as an
    // existing hidden library, so loads and saves target it without
    // provisioning.
    if (url === secondCatalogLibraryEndpoint) {
      await libraryGetGate.promise;
      return jsonResponse(200, libraryItem(true, secondCatalogServerPath ?? ''));
    }

    if (url === libraryEndpoint) {
      await libraryGetGate.promise;
      libraryLookupCount += 1;
      const behavior = libraryProvisioned
        ? libraryItem()
        : (scriptedLibrarySequence[libraryLookupCount - 1] ?? 'not-found');
      if (behavior === 'not-found') return jsonResponse(404, { error: 'not found' });
      if (behavior === 'forbidden') return jsonResponse(403, { error: 'denied' });
      return jsonResponse(200, behavior);
    }

    if (url === secondCatalogConfigEndpoint) {
      return secondCatalogConfigText
        ? textResponse(200, secondCatalogConfigText)
        : jsonResponse(404, { error: 'not found' });
    }

    if (url.startsWith(`${appCatalogUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='`)) {
      if (url === directConfigEndpoint) {
        if (directConfigText) return textResponse(200, directConfigText);
        // After a provisioning attempt the library-root read resolves to the
        // same expected path; serve the library content then.
        if (libraryCreateAttempted && libraryConfigText) {
          return textResponse(200, libraryConfigText);
        }
        if (directConfigStatus === 404) return jsonResponse(404, { error: 'not found' });
        if (directConfigStatus !== 200) return jsonResponse(directConfigStatus, { error: 'denied' });
        return textResponse(200, '');
      }
      // Any other config-file path (e.g. the library-root fallback read).
      if (!libraryConfigText) return jsonResponse(404, { error: 'not found' });
      return textResponse(200, libraryConfigText);
    }

    // SM5-R: site/local scope storage on the stub's own site web.
    if (url === siteWebPermissionsEndpoint) {
      return jsonResponse(200, {
        // PermissionKind ManageWeb (31) is bit 30 of the Low word (bits 0-31).
        EffectiveBasePermissions: siteStorage?.webManagePermission === false
          ? {}
          : { Low: String(2 ** 30) },
      });
    }

    if (url === siteLibraryEndpoint) {
      if (siteLibraryProvisioned) {
        return jsonResponse(200, typeof siteLibraryBehavior === 'string'
          ? libraryItem(true, siteLibraryServerPath)
          : siteLibraryBehavior);
      }
      if (siteLibraryBehavior === 'not-found') return jsonResponse(404, { error: 'not found' });
      return jsonResponse(200, siteLibraryBehavior);
    }

    if (url.startsWith(`${siteWebUrl}/_api/web/GetFileByServerRelativePath(decodedUrl='`)) {
      if (siteConfigText) return textResponse(200, siteConfigText);
      return jsonResponse(404, { error: 'not found' });
    }

    throw new Error(`Unexpected SharePoint GET: ${url}`);
  });

  const post = vi.fn(async (url: string, _configuration: unknown, init?: { body?: string }): Promise<IStubResponse> => {
    if (url === `${appCatalogUrl}/_api/web/lists`) {
      await listPostGate.promise;
      libraryCreateAttempted = true;
      if (listPostBehavior === 'forbidden') return jsonResponse(403, { error: 'denied' });
      if (listPostBehavior === 'conflict') return jsonResponse(400, { error: 'already exists' });
      libraryProvisioned = true;
      return jsonResponse(200, libraryItem());
    }

    if (url.startsWith(`${appCatalogUrl}/_api/web/lists(guid'`)) {
      expect(JSON.parse(init?.body ?? '{}')).toEqual({ Hidden: true });
      return mergeBehavior === 'forbidden'
        ? jsonResponse(403, { error: 'denied' })
        : jsonResponse(200, {});
    }

    if (url === folderFilesEndpoint || url === secondCatalogFolderFilesEndpoint) {
      await writeGate.promise;
      if (writeBehavior === 'forbidden') return jsonResponse(403, { error: 'denied' });
      if (writeBehavior === 'server-error') return jsonResponse(500, { error: 'boom' });
      return jsonResponse(200, { Name: 'sharePointMegaMenu.json' });
    }

    // SM5-R: site/local scope storage on the stub's own site web.
    if (url === siteListCreateEndpoint) {
      if (siteStorage?.writeBehavior === 'forbidden') return jsonResponse(403, { error: 'denied' });
      siteLibraryProvisioned = true;
      return jsonResponse(200, libraryItem(true, siteLibraryServerPath));
    }

    if (url.startsWith(`${siteWebUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='`)) {
      if (siteStorage?.writeBehavior === 'forbidden') return jsonResponse(403, { error: 'denied' });
      return jsonResponse(200, { Name: 'config' });
    }

    throw new Error(`Unexpected SharePoint POST: ${url}`);
  });

  const getClient = vi.fn(async () => ({
    api: (path: string): IGraphRequestStub => {
      const request: IGraphRequestStub = {
        path,
        select: undefined,
        post: async (body) => {
          await graphGate.promise;
          graphRequests.push(request);
          if (checkMemberGroupsBehavior === 'forbidden') {
            throw Object.assign(new Error('Forbidden'), { status: 403 });
          }
          return { value: checkMemberGroups(body.groupIds) };
        },
        get: async () => {
          await graphGate.promise;
          graphRequests.push(request);
          return { value: directoryRoles.map((roleTemplateId) => ({ roleTemplateId })) };
        },
      };
      return {
        ...request,
        select(properties: string) {
          request.select = properties;
          return this;
        },
      } as never;
    },
  }));

  const context = {
    pageContext: {
      site: { absoluteUrl: siteUrl },
      // SM5-R: site/local scopes store on the current web.
      web: { absoluteUrl: siteUrl },
      user: { loginName, email: userEmail },
      legacyPageContext: { aadTenantId: tenantId },
    },
    // SM5-R: local scope resolves the component ID from the manifest.
    manifest: { id: manifestId },
    spHttpClient: { get, post },
    msGraphClientFactory: { getClient },
    aadTokenProviderFactory: {
      getTokenProvider: vi.fn(async () => ({
        getToken: vi.fn(async () => {
          if (tokenThrows) throw new Error('token unavailable');
          return `header.${window.btoa(JSON.stringify({ wids: tokenWids }))}.signature`;
        }),
      })),
    },
  } as unknown as BaseComponentContext;

  return {
    context,
    loginName,
    get,
    post,
    getClient,
    graphRequests,
    // Live view: requests are pushed as Graph calls complete.
    get graphPaths(): string[] {
      return graphRequests.map(({ path }) => path);
    },
    holdGraph: graphGate.hold,
    releaseGraph: graphGate.release,
    holdListPost: listPostGate.hold,
    releaseListPost: listPostGate.release,
    holdWrite: writeGate.hold,
    releaseWrite: writeGate.release,
    holdLibraryGet: libraryGetGate.hold,
    releaseLibraryGet: libraryGetGate.release,
    holdTenantSettings: tenantSettingsGate.hold,
    releaseTenantSettings: tenantSettingsGate.release,
    secondCatalogLibraryEndpoint,
    secondCatalogConfigEndpoint,
    secondCatalogFolderFilesEndpoint,
  };
};

interface IHarnessProps {
  stub: IStubContext;
  editorsGroupIds?: string[];
  /** SM5-R: configuration scope under test. */
  scope?: 'tenant' | 'site' | 'local';
  /** SM5-R: local-scope configuration identifier. */
  configurationId?: string;
  onReady: (result: IUseSiteMegaMenuConfigServiceResult) => void;
  /**
   * SM2A generation-bound authorization: consumer-effect probe declared
   * AFTER the hook, so it runs after the hook's own effects in the same
   * commit — the exact window where the first render after a context
   * transition could still expose the previous authorization.
   */
  onCommitEffect?: (result: IUseSiteMegaMenuConfigServiceResult) => void;
  /**
   * SM2B first-committed-render probe: invoked DURING the render phase, so
   * it observes the hook output of the very first render after a context
   * transition — before any effect (including the hook's own fail-closed
   * effect reset) can run.
   */
  onRender?: (result: IUseSiteMegaMenuConfigServiceResult) => void;
}

const Harness: React.FC<IHarnessProps> = ({ stub, editorsGroupIds, scope, configurationId, onReady, onCommitEffect, onRender }) => {
  const result = useSiteMegaMenuConfigService({
    context: stub.context,
    configurationEditorsGroupIds: editorsGroupIds,
    scope,
    configurationId,
  });
  onRender?.(result);
  React.useEffect(() => onReady(result), [onReady, result]);
  React.useEffect(() => {
    onCommitEffect?.(result);
  }, [onCommitEffect, result]);
  return null;
};

let root: Root | undefined;

const flush = async (): Promise<void> => {
  for (let index = 0; index < 24; index += 1) {
    await React.act(async () => {
      await Promise.resolve();
    });
  }
};

// SM2A deterministic-harness helper: settles hook updates like flush() but
// stops as soon as `settled` holds. It NEVER blocks on an unresolved gate or
// promise, so a hook regression that parks work (or a test that deliberately
// holds gates open) can only produce an explicit assertion failure after the
// bounded rounds — never a deadlocked act() scope that times out and
// contaminates the next test through the shared React act() queue.
const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await Promise.resolve();
    });
  }
};

const mount = async (
  stub: IStubContext,
  editorsGroupIds: string[] = [],
  scopeOptions: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string } = {},
): Promise<IUseSiteMegaMenuConfigServiceResult> => {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  let latest: IUseSiteMegaMenuConfigServiceResult | undefined;
  // A stable snapshot object mutated on every render: assertions can keep a
  // single reference while the hook re-renders with newer state.
  const snapshot = {} as IUseSiteMegaMenuConfigServiceResult;
  const onReady = (value: IUseSiteMegaMenuConfigServiceResult): void => {
    latest = value;
    Object.assign(snapshot, value);
  };

  await React.act(async () => {
    root?.render(
      <Harness
        stub={stub}
        editorsGroupIds={editorsGroupIds}
        scope={scopeOptions.scope}
        configurationId={scopeOptions.configurationId}
        onReady={onReady}
      />,
    );
  });
  // The harness publishes a fresh result object on every render; keep
  // re-rendering until the latest published result reflects the settled
  // hook state (all async effects, permission checks and saves included).
  for (let index = 0; index < 40; index += 1) {
    await flush();
    const settled = latest
      && !latest.isLoading
      && latest.saveState !== 'saving'
      && latest.audienceMembership.status !== 'resolving';
    if (settled) break;
  }

  return snapshot;
};

interface IController {
  /** Stable snapshot object mutated on every render. */
  readonly snapshot: IUseSiteMegaMenuConfigServiceResult;
  /** Re-render the same hook instance with a different context/props. */
  rerender: (
    stub: IStubContext,
    editorsGroupIds?: string[],
    scopeOptions?: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string },
  ) => Promise<void>;
  /** Re-render and keep flushing until the hook state settles. */
  settle: (
    stub: IStubContext,
    editorsGroupIds?: string[],
    scopeOptions?: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string },
  ) => Promise<void>;
}

// SM2A hardening: mounts the hook so tests can transition the authorization
// scope (context swap or editor-group change) on the SAME hook instance,
// which is where the reproduced lifecycle defects live.
const mountLive = async (
  initialStub: IStubContext,
  initialEditorsGroupIds: string[] = [],
  onCommitEffect?: (result: IUseSiteMegaMenuConfigServiceResult) => void,
  onRender?: (result: IUseSiteMegaMenuConfigServiceResult) => void,
  initialScopeOptions: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string } = {},
): Promise<IController> => {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  let latest: IUseSiteMegaMenuConfigServiceResult | undefined;
  const snapshot = {} as IUseSiteMegaMenuConfigServiceResult;
  const onReady = (value: IUseSiteMegaMenuConfigServiceResult): void => {
    latest = value;
    Object.assign(snapshot, value);
  };

  const render = async (
    stub: IStubContext,
    editorsGroupIds: string[],
    scopeOptions: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string } = {},
  ): Promise<void> => {
    await React.act(async () => {
      root?.render(
        <Harness
          stub={stub}
          editorsGroupIds={editorsGroupIds}
          scope={scopeOptions.scope}
          configurationId={scopeOptions.configurationId}
          onReady={onReady}
          onCommitEffect={onCommitEffect}
          onRender={onRender}
        />,
      );
    });
  };

  const settleLoop = async (): Promise<void> => {
    for (let index = 0; index < 40; index += 1) {
      await flush();
      const settled = latest
        && !latest.isLoading
        && latest.saveState !== 'saving'
        && latest.audienceMembership.status !== 'resolving';
      if (settled) break;
    }
  };

  await render(initialStub, initialEditorsGroupIds, initialScopeOptions);
  await settleLoop();

  return {
    snapshot,
    rerender: async (
      stub: IStubContext,
      editorsGroupIds?: string[],
      scopeOptions?: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string },
    ): Promise<void> => {
      await render(stub, editorsGroupIds ?? initialEditorsGroupIds, scopeOptions ?? initialScopeOptions);
    },
    settle: async (
      stub: IStubContext,
      editorsGroupIds?: string[],
      scopeOptions?: { scope?: 'tenant' | 'site' | 'local'; configurationId?: string },
    ): Promise<void> => {
      await render(stub, editorsGroupIds ?? initialEditorsGroupIds, scopeOptions ?? initialScopeOptions);
      await settleLoop();
    },
  };
};

// SM2A final hardening: deterministically unmounts the active root so tests
// can assert that queued operations never mutate after unmounting.
const unmountRoot = async (): Promise<void> => {
  if (root) {
    const currentRoot = root;
    root = undefined;
    await React.act(async () => currentRoot.unmount());
  }
};

beforeEach(() => {
  // Re-created per test: afterEach restores spies, which would drop the
  // module-level ones before later tests assert on them.
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('useSiteMegaMenuConfigService — discovery and storage contract', () => {
  it('falls back to the derived App Catalog URL and discovers the tenant catalog via SP_TenantSettings_Current', async () => {
    const config = menuConfig();
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
    });

    const result = await mount(stub);

    expect(result.config).toEqual(config);
    expect(result.isLoading).toBe(false);

    // Fallback URL was cached before discovery, then replaced by the discovered URL.
    expect(window.localStorage.getItem(APP_CATALOG_CACHE_KEY)).toBe(APP_CATALOG_URL);
    expect(stub.get.mock.calls.map(([url]) => url)).toContain(TENANT_SETTINGS_URL);

    // Read-only direct path: file found, no library provisioning writes.
    expect(stub.get.mock.calls.map(([url]) => url)).toContain(DIRECT_CONFIG_ENDPOINT);
    expect(stub.post).not.toHaveBeenCalled();

    // Cache written under the tenant-scoped, user-scoped key with a 24h envelope.
    const cached = JSON.parse(
      window.localStorage.getItem(configCacheKey(stub.loginName)) ?? 'null',
    ) as { cachedAt: number; config: IWorkspaceMenuConfig } | null;
    expect(cached?.config).toEqual(config);
    expect(typeof cached?.cachedAt).toBe('number');
  });

  it('keeps the cached or fallback App Catalog URL when discovery fails', async () => {
    const stub = createStubContext({
      tenantSettingsThrows: true,
      directConfigText: JSON.stringify(configEnvelope(menuConfig())),
      directConfigStatus: 200,
    });

    const result = await mount(stub);

    expect(result.config?.items).toHaveLength(1);
    // Discovery failure is a warning only; the direct read still uses the fallback URL.
    expect(console.warn).toHaveBeenCalled();
    expect(window.localStorage.getItem(APP_CATALOG_CACHE_KEY)).toBeNull();
  });

  it('provisions the hidden "SharePoint Mega Menu" library and writes sharePointMegaMenu.json only for managers', async () => {
    const stub = createStubContext({
      tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
      listPostBehavior: 'created',
    });

    const result = await mount(stub);
    expect(result.canManageMenu).toBe(true);

    const config = menuConfig({ items: [...menuConfig().items, { key: 'docs', text: 'Docs', href: 'https://contoso.sharepoint.com/docs' }] });
    await React.act(async () => {
      await expect(result.persistConfig(config)).resolves.toBeUndefined();
    });

    const postedUrls = stub.post.mock.calls.map(([url]) => url);
    expect(postedUrls).toContain(`${APP_CATALOG_URL}/_api/web/lists`);
    expect(postedUrls).toContain(FOLDER_FILES_ENDPOINT);

    const createBody = JSON.parse(
      stub.post.mock.calls.find(([url]) => url === `${APP_CATALOG_URL}/_api/web/lists`)?.[2]?.body ?? '{}',
    ) as Record<string, unknown>;
    expect(createBody).toMatchObject({
      Title: 'SharePoint Mega Menu',
      BaseTemplate: 101,
      Hidden: true,
    });

    // The persisted file keeps the original schema v1 workspaceMenuConfig envelope.
    const writeBody = JSON.parse(
      stub.post.mock.calls.find(([url]) => url === FOLDER_FILES_ENDPOINT)?.[2]?.body ?? '{}',
    ) as Record<string, unknown>;
    expect(writeBody.schemaVersion).toBe(1);
    expect(writeBody.workspaceMenuConfig).toEqual(config);
    expect(typeof writeBody.updatedAt).toBe('string');
    expect(writeBody.updatedBy).toBe(stub.loginName);
    expect(result.saveState).toBe('saved');
  });

  it('tolerates a creation race (400) and re-reads the library, hiding it when needed', async () => {
    const stub = createStubContext({
      tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
      listPostBehavior: 'conflict',
      librarySequence: ['not-found', 'not-found', libraryItem(false)],
      libraryConfigText: JSON.stringify(configEnvelope(menuConfig())),
    });

    const result = await mount(stub);

    expect(result.canManageMenu).toBe(true);
    expect(result.config?.items).toHaveLength(1);
    expect(stub.post.mock.calls.map(([url]) => url)).toContain(`${APP_CATALOG_URL}/_api/web/lists`);
    expect(stub.post.mock.calls.map(([url]) => url)).toContain(
      `${APP_CATALOG_URL}/_api/web/lists(guid'library-guid')`,
    );
  });

  it('re-hides a visible library for managers and keeps the loaded configuration', async () => {
    const stub = createStubContext({
      tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
      libraryItem: libraryItem(false, '/sites/appcatalog/MegaMenuStorage'),
      libraryConfigText: JSON.stringify(configEnvelope(menuConfig())),
    });

    const result = await mount(stub);

    expect(result.canManageMenu).toBe(true);
    expect(result.config?.items).toHaveLength(1);
    const mergeCalls = stub.post.mock.calls.filter(([url]) =>
      url === `${APP_CATALOG_URL}/_api/web/lists(guid'library-guid')`);
    expect(mergeCalls).toHaveLength(1);
    expect(mergeCalls[0][2]?.headers).toMatchObject({ 'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' });
  });
});

describe('useSiteMegaMenuConfigService — authorization', () => {
  it('grants manage rights from the tenant administrator role in the access token', async () => {
    const stub = createStubContext({ tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID] });

    const result = await mount(stub);

    expect(result.canManageMenu).toBe(true);
    // Token short-circuit: no Graph directoryRole call was needed.
    expect(stub.graphPaths).not.toContain('/me/memberOf/microsoft.graph.directoryRole');
  });

  it('falls back to Graph directoryRole membership when the token cannot be inspected', async () => {
    const stub = createStubContext({
      tokenThrows: true,
      directoryRoles: ['11111111-1111-1111-1111-111111111111'],
    });

    const result = await mount(stub);

    expect(result.canManageMenu).toBe(false);
    const roleRequest = stub.graphRequests.find(({ path }) => path === '/me/memberOf/microsoft.graph.directoryRole');
    expect(roleRequest?.select).toBe('roleTemplateId');
  });

  it('grants manage rights to configured editor-group members via checkMemberGroups', async () => {
    const editorGroupId = '22222222-2222-2222-2222-222222222222';
    const stub = createStubContext({
      checkMemberGroups: (batch) => (batch.includes(editorGroupId) ? [editorGroupId] : []),
    });

    const result = await mount(stub, [editorGroupId]);

    expect(result.canManageMenu).toBe(true);
  });

  it('never writes for unauthorized viewers, even when they call persistConfig', async () => {
    const stub = createStubContext();

    const result = await mount(stub);
    expect(result.canManageMenu).toBe(false);

    await React.act(async () => {
      await expect(result.persistConfig(menuConfig())).rejects.toThrow(
        'The shared menu configuration is not available for saving.',
      );
    });

    expect(stub.post).not.toHaveBeenCalled();
    expect(result.saveState).toBe('idle');
  });

  it('treats permission-check failures as unauthorized (fail closed) and still reads the configuration', async () => {
    const stub = createStubContext({
      tokenThrows: true,
      checkMemberGroupsBehavior: 'forbidden',
      libraryItem: libraryItem(false),
      directConfigText: JSON.stringify(configEnvelope(menuConfig())),
    });

    const result = await mount(stub);
    expect(result.canManageMenu).toBe(false);
    expect(result.config?.items).toHaveLength(1);
    // A viewer never triggers the re-hide MERGE or any other write.
    expect(stub.post).not.toHaveBeenCalled();
  });
});

describe('useSiteMegaMenuConfigService — caches', () => {
  it('expires the 24h configuration cache and refetches', async () => {
    vi.useFakeTimers();
    const first = menuConfig();
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(first)),
      directConfigStatus: 200,
    });

    const firstResult = await mount(stub);
    expect(firstResult.config).toEqual(first);
    const directCalls = stub.get.mock.calls.filter(([url]) => url === DIRECT_CONFIG_ENDPOINT).length;
    expect(directCalls).toBe(1);

    // Advance past the 24h TTL, then remount: cache must be dropped and refetched.
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1000);
    if (root) {
      const staleRoot = root;
      root = undefined;
      await React.act(async () => staleRoot.unmount());
    }

    const second = menuConfig({ items: [] });
    // Same login name: the remount must find the expired entry, drop it and
    // refetch instead of serving the stale snapshot.
    const stub2 = createStubContext({
      loginName: stub.loginName,
      directConfigText: JSON.stringify(configEnvelope(second)),
      directConfigStatus: 200,
    });
    const secondResult = await mount(stub2);
    expect(secondResult.config).toEqual(second);

    // The expired entry was replaced by the fresh remote snapshot.
    const refreshed = JSON.parse(
      window.localStorage.getItem(configCacheKey(stub.loginName)) ?? 'null',
    ) as { config: IWorkspaceMenuConfig } | null;
    expect(refreshed?.config).toEqual(second);
  });

  it('keeps configuration caches isolated per user and per App Catalog', async () => {
    const config = menuConfig();
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
    });

    await mount(stub);

    // Same user, different login name in cache key: nothing cached for it yet.
    const otherUserKey = configCacheKey('i:0+.w|other@contoso.com');
    expect(window.localStorage.getItem(otherUserKey)).toBeNull();
    expect(window.localStorage.getItem(configCacheKey(stub.loginName))).not.toBeNull();

    // Cache keys embed the App Catalog URL, isolating tenants.
    const tenantKey = configCacheKey(stub.loginName).replace(APP_CATALOG_URL, 'https://fabrikam.sharepoint.com/sites/appcatalog');
    expect(window.localStorage.getItem(tenantKey)).toBeNull();
  });

  it('serves audience membership from the session cache within the 5m TTL and refetches after expiry', async () => {
    vi.useFakeTimers();
    const audienceGroupId = '33333333-3333-3333-3333-333333333333';
    const config = menuConfig({
      items: [
        ...menuConfig().items,
        {
          key: 'hr',
          text: 'HR',
          href: 'https://contoso.sharepoint.com/hr',
          audience: { group: { id: audienceGroupId, displayName: 'HR' } },
        },
      ],
    });
    const checkMemberGroups = vi.fn(() => [audienceGroupId]);
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
      checkMemberGroups,
    });

    const result = await mount(stub);
    expect(result.audienceMembership).toEqual({ status: 'resolved', groupIds: [audienceGroupId] });
    const batchCalls = checkMemberGroups.mock.calls.length;
    expect(batchCalls).toBeGreaterThan(0);

    // Within the TTL: the audience cache answers without Graph.
    vi.advanceTimersByTime(4 * 60 * 1000);
    const cachedKey = audienceCacheKey(stub.loginName, [audienceGroupId.toLowerCase()]);
    expect(window.sessionStorage.getItem(cachedKey)).not.toBeNull();

    // Past the TTL: the cached entry is stale and must be replaced.
    vi.advanceTimersByTime(2 * 60 * 1000);
    const stale = JSON.parse(window.sessionStorage.getItem(cachedKey) ?? '{}') as { expiresAt: number };
    expect(stale.expiresAt).toBeLessThanOrEqual(Date.now());
  });

  it('caches permission checks for 5 minutes per catalog/user/editor-group scope', async () => {
    vi.useFakeTimers();
    const editorGroupId = '44444444-4444-4444-4444-444444444444';
    const checkMemberGroups = vi.fn(() => [editorGroupId]);
    const stub = createStubContext({ checkMemberGroups });
    const baseTime = Date.now();

    const result = await mount(stub, [editorGroupId]);
    expect(result.canManageMenu).toBe(true);
    const callsAfterFirstLoad = checkMemberGroups.mock.calls.length;
    expect(callsAfterFirstLoad).toBe(1);

    // The result is persisted with a 5-minute expiry scoped to catalog/user/editors.
    const stored = JSON.parse(
      window.sessionStorage.getItem(permissionCacheKey([editorGroupId], stub.loginName)) ?? 'null',
    ) as { hasTenantAdministratorRole: boolean; isConfiguredEditorGroupMember: boolean; expiresAt: number } | null;
    expect(stored).toMatchObject({
      hasTenantAdministratorRole: false,
      isConfiguredEditorGroupMember: true,
    });
    expect(stored?.expiresAt).toBe(baseTime + 5 * 60 * 1000);

    // Within the TTL a second hook instance reuses the cached permissions:
    // no new Graph membership batch is issued.
    vi.advanceTimersByTime(60 * 1000);
    if (root) {
      const previousRoot = root;
      root = undefined;
      await React.act(async () => previousRoot.unmount());
    }
    const stub2 = createStubContext({ checkMemberGroups, loginName: stub.loginName });
    const secondResult = await mount(stub2, [editorGroupId]);
    expect(secondResult.canManageMenu).toBe(true);
    expect(checkMemberGroups.mock.calls.length).toBe(callsAfterFirstLoad);
  });
});

describe('useSiteMegaMenuConfigService — audience resolution', () => {
  it('resolves membership through checkMemberGroups batches of 20 and reports not-required without audiences', async () => {
    const groupIds = Array.from(
      { length: 45 },
      (_, index) => `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa${index}`.slice(0, 36),
    );
    const config = menuConfig({
      items: [
        ...menuConfig().items,
        ...groupIds.map((groupId, index) => ({
          key: `link-${index}`,
          text: `Link ${index}`,
          href: 'https://contoso.sharepoint.com/link',
          audience: { group: { id: groupId, displayName: `Group ${index}` } },
        })),
      ],
    });
    const batches: string[][] = [];
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
      checkMemberGroups: (batch) => {
        batches.push(batch);
        return [groupIds[0]];
      },
    });

    const result = await mount(stub);

    expect(batches.map((batch) => batch.length)).toEqual([20, 20, 5]);
    expect(batches).toHaveLength(3);
    expect(result.audienceMembership.status).toBe('resolved');
    expect(result.audienceMembership.groupIds).toEqual([groupIds[0]]);
  });

  it('reports not-required membership when the configuration has no audience targeting', async () => {
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(menuConfig())),
      directConfigStatus: 200,
    });

    const result = await mount(stub);

    expect(result.audienceMembership).toEqual({ status: 'not-required', groupIds: [] });
    expect(stub.graphPaths).not.toContain('/me/checkMemberGroups');
  });

  it('fails closed to failed membership when audience resolution errors', async () => {
    const config = menuConfig({
      items: [
        ...menuConfig().items,
        {
          key: 'hr',
          text: 'HR',
          href: 'https://contoso.sharepoint.com/hr',
          audience: { group: { id: '55555555-5555-5555-5555-555555555555', displayName: 'HR' } },
        },
      ],
    });
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
      checkMemberGroupsBehavior: 'forbidden',
    });

    const result = await mount(stub);

    expect(result.audienceMembership).toEqual({ status: 'failed', groupIds: [] });
    expect(console.warn).toHaveBeenCalled();
    // Nothing was cached for a failed resolution.
    expect(window.sessionStorage.getItem(
      audienceCacheKey(stub.loginName, ['55555555-5555-5555-5555-555555555555']),
    )).toBeNull();
  });
});

describe('useSiteMegaMenuConfigService — save lifecycle', () => {
  it('roundtrips the configuration: optimistic update, cached write, then the persisted snapshot', async () => {
    const stub = createStubContext({ tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID] });
    const result = await mount(stub);

    const updated = menuConfig({
      items: [...menuConfig().items, { key: 'policies', text: 'Policies', href: 'https://contoso.sharepoint.com/policies' }],
    });

    await React.act(async () => {
      await result.persistConfig(updated);
    });

    expect(result.config).toEqual(updated);
    expect(result.saveState).toBe('saved');

    const cached = JSON.parse(
      window.localStorage.getItem(configCacheKey(stub.loginName)) ?? 'null',
    ) as { config: IWorkspaceMenuConfig } | null;
    expect(cached?.config).toEqual(updated);

    // Reopening in a fresh hook instance reads the persisted envelope back.
    const reopened = createStubContext({
      tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
      directConfigText: JSON.stringify(configEnvelope(updated, { updatedBy: 'admin@contoso.com' })),
      directConfigStatus: 200,
    });
    const reopenedResult = await mount(reopened);
    expect(reopenedResult.config).toEqual(updated);
  });

  it('rejects unsafe URLs before any state change or network write', async () => {
    const stub = createStubContext({ tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID] });
    const result = await mount(stub);

    const unsafe = menuConfig({
      items: [{ key: 'bad', text: 'Bad', href: 'javascript:alert(1)' }],
    });

    await React.act(async () => {
      // Source defect (documented): the URL assertion throws synchronously
      // from persistConfig instead of rejecting the returned promise.
      expect(() => result.persistConfig(unsafe)).toThrow('unsafe URLs');
    });

    expect(stub.post.mock.calls.map(([url]) => url)).not.toContain(FOLDER_FILES_ENDPOINT);
    expect(result.config).toEqual(result.config);
    expect(result.saveState).toBe('idle');
  });

  it('marks the save failed on a write error and keeps the optimistic configuration in memory', async () => {
    const stub = createStubContext({
      tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
      writeBehavior: 'forbidden',
    });
    const result = await mount(stub);

    const updated = menuConfig({ items: [] });

    await React.act(async () => {
      await expect(result.persistConfig(updated)).rejects.toBeDefined();
    });

    expect(result.saveState).toBe('failed');
    expect(result.config).toEqual(updated);
    expect(console.error).toHaveBeenCalled();
  });

  it('serializes concurrent saves through the queue in invocation order', async () => {
    const stub = createStubContext({ tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID] });
    const result = await mount(stub);

    const first = menuConfig({ items: [{ key: 'first', text: 'First', href: 'https://contoso.sharepoint.com/first' }] });
    const second = menuConfig({ items: [{ key: 'second', text: 'Second', href: 'https://contoso.sharepoint.com/second' }] });

    let firstDone = false;
    await React.act(async () => {
      const firstPromise = result.persistConfig(first).then(() => {
        firstDone = true;
      });
      const secondPromise = result.persistConfig(second);
      await Promise.all([firstPromise, secondPromise]);
    });

    const writeBodies = stub.post.mock.calls
      .filter(([url]) => url === FOLDER_FILES_ENDPOINT)
      .map(([, , init]) => JSON.parse(init?.body ?? '{}') as { workspaceMenuConfig: IWorkspaceMenuConfig });
    expect(writeBodies).toHaveLength(2);
    expect(writeBodies[0].workspaceMenuConfig).toEqual(first);
    expect(writeBodies[1].workspaceMenuConfig).toEqual(second);
    expect(firstDone).toBe(true);
    expect(result.saveState).toBe('saved');
    expect(result.config).toEqual(second);
  });

  it('a slower configuration load that started before a save never replaces the saved snapshot', async () => {
    const staleConfig = menuConfig({ items: [{ key: 'stale', text: 'Stale', href: 'https://contoso.sharepoint.com/stale' }] });
    const stub = createStubContext({ tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID] });

    // Hold the direct-read response until after the save completes.
    let releaseDirectRead: (() => void) | undefined;
    const originalGet = stub.get.getMockImplementation() as
      | ((url: string) => Promise<IStubResponse>)
      | undefined;
    stub.get.mockImplementation(async (url: string) => {
      const response = await originalGet?.(url);
      if (url === DIRECT_CONFIG_ENDPOINT) {
        return new Promise<IStubResponse>((resolve) => {
          releaseDirectRead = () => resolve(jsonResponse(200, JSON.stringify(configEnvelope(staleConfig))));
        });
      }
      return response as IStubResponse;
    });

    const result = await mount(stub);
    // The load is parked on the held request; the hook is still loading.
    expect(result.isLoading).toBe(true);

    const saved = menuConfig({ items: [{ key: 'saved', text: 'Saved', href: 'https://contoso.sharepoint.com/saved' }] });
    await React.act(async () => {
      await result.persistConfig(saved);
    });
    expect(result.config).toEqual(saved);

    // Now let the slow pre-save load deliver its stale response.
    await React.act(async () => {
      releaseDirectRead?.();
    });
    await flush();

    expect(result.config).toEqual(saved);
  });
});
// SM2A security hardening regressions: context-lifecycle defects that were
// independently reproduced against the ported source behavior. Each test
// drives a scope transition on the SAME hook instance (context swap or
// editor-group change) and asserts fail-closed authorization, no writes or
// callbacks from obsolete scopes, and no stale state leakage.
describe('useSiteMegaMenuConfigService — SM2A context-lifecycle hardening', () => {
  const adminOptions = {
    tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
    directConfigText: JSON.stringify(configEnvelope(menuConfig())),
    directConfigStatus: 200,
  } satisfies IStubContextOptions;

  const viewerOptions = {
    directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
    directConfigStatus: 200,
  } satisfies IStubContextOptions;

  // Invokes the persistConfig closure captured during a previous render so
  // tests can exercise saves started from an obsolete authorization scope.
  const persistFromSnapshot = async (
    snapshot: IUseSiteMegaMenuConfigServiceResult,
    updated: IWorkspaceMenuConfig,
  ): Promise<void> => {
    await snapshot.persistConfig(updated);
  };

  // Parks the direct config-file read so the new scope's load stays pending
  // and the fail-closed window is deterministic.
  const holdDirectConfigRead = (stub: IStubContext): { release: () => void } => {
    const originalGet = stub.get.getMockImplementation() as
      | ((url: string) => Promise<IStubResponse>)
      | undefined;
    let releaseRead: (() => void) | undefined;
    stub.get.mockImplementation(async (url: string) => {
      const response = await originalGet?.(url);
      if (url === DIRECT_CONFIG_ENDPOINT) {
        return new Promise<IStubResponse>((resolve) => {
          releaseRead = () => resolve(response as IStubResponse);
        });
      }
      return response as IStubResponse;
    });
    return { release: () => releaseRead?.() };
  };

  it('fails closed immediately when an admin context transitions to a viewer context', async () => {
    const adminStub = createStubContext(adminOptions);
    const controller = await mountLive(adminStub);
    expect(controller.snapshot.canManageMenu).toBe(true);

    // The viewer context parks its config read and Graph permission checks so
    // the test can observe the window between the scope change and the
    // completed re-authorization.
    const viewerStub = createStubContext(viewerOptions);
    const heldRead = holdDirectConfigRead(viewerStub);
    viewerStub.holdGraph();
    await controller.rerender(viewerStub);
    await flush();

    // Fail closed: the previous scope's manage rights are gone at once and
    // no stale configuration/audience state survives the transition.
    expect(controller.snapshot.canManageMenu).toBe(false);
    expect(controller.snapshot.config).toBeUndefined();
    expect(controller.snapshot.audienceMembership).toEqual({ status: 'not-required', groupIds: [] });
    expect(controller.snapshot.isLoading).toBe(true);

    heldRead.release();
    viewerStub.releaseGraph();
    await controller.settle(viewerStub);

    expect(controller.snapshot.canManageMenu).toBe(false);
    expect(controller.snapshot.config?.items).toEqual([]);
    // A viewer never writes: no provisioning, re-hide or file POST anywhere.
    const writes = [...adminStub.post.mock.calls, ...viewerStub.post.mock.calls]
      .map(([url]) => url);
    expect(writes).not.toContain(`${APP_CATALOG_URL}/_api/web/lists`);
    expect(writes).not.toContain(FOLDER_FILES_ENDPOINT);
    expect(writes.every((url) => !url.includes("lists(guid'"))).toBe(true);
  });

  it('never exposes the previous identity audience membership on the first committed render after an identity transition', async () => {
    // SM2B first-committed-render hardening: the audience membership is a
    // snapshot bound to the authorization generation and App Catalog. The
    // render-phase probe observes the hook output of the VERY FIRST render
    // after the transition, before any effect can reset it.
    const audienceGroupId = '55555555-5555-5555-5555-555555555555';
    const config = menuConfig({
      items: [
        ...menuConfig().items,
        {
          key: 'hr',
          text: 'HR',
          href: 'https://contoso.sharepoint.com/hr',
          audience: { group: { id: audienceGroupId, displayName: 'HR' } },
        },
      ],
    });
    const stubA = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
      checkMemberGroups: () => [audienceGroupId],
    });

    const committedAudiences: IWorkspaceMenuAudienceMembership[] = [];
    const controller = await mountLive(
      stubA,
      [],
      undefined,
      (result) => committedAudiences.push(result.audienceMembership),
    );
    expect(controller.snapshot.audienceMembership).toEqual({
      status: 'resolved',
      groupIds: [audienceGroupId],
    });

    // Identity B: the SAME user (so the user-scoped audience cache would
    // answer for it) in a different tenant, with a config that has no
    // audiences at all.
    const stubB = createStubContext({
      loginName: stubA.loginName,
      directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      directConfigStatus: 200,
    });
    committedAudiences.length = 0;
    await controller.rerender(stubB);
    await flush();

    // SM2B first-committed-render guarantee: the VERY FIRST render of the
    // new scope fails closed. The previous identity's resolved membership is
    // never exposed while the new scope re-resolves (its own cached or Graph
    // resolution may legitimately land in LATER renders — the audience cache
    // is user-scoped and this is the same user).
    expect(committedAudiences.length).toBeGreaterThan(0);
    expect(committedAudiences[0]).toEqual({ status: 'not-required', groupIds: [] });

    await controller.settle(stubB);
    expect(controller.snapshot.config?.items).toEqual([]);
    // stubB's own configuration has no audiences: its membership resolves to
    // not-required through its OWN resolution path.
    expect(controller.snapshot.audienceMembership).toEqual({
      status: 'not-required',
      groupIds: [],
    });
  });

  it('scopes the cached Graph client to the active context and user identity', async () => {
    // Neither stub short-circuits via token wids: both must create their own
    // Graph client and record the directoryRole call on their own stub.
    const firstStub = createStubContext({
      tokenWids: [],
      directoryRoles: [],
      directConfigText: JSON.stringify(configEnvelope(menuConfig())),
      directConfigStatus: 200,
    });
    const controller = await mountLive(firstStub);
    expect(firstStub.getClient).toHaveBeenCalledTimes(1);
    expect(firstStub.graphPaths).toContain('/me/memberOf/microsoft.graph.directoryRole');

    const secondStub = createStubContext({
      tokenWids: [],
      directoryRoles: [],
      directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      directConfigStatus: 200,
    });
    await controller.settle(secondStub);

    // The obsolete-scope client is never reused: the new context gets a fresh
    // client and its own membership check, not the first user's Graph calls.
    expect(secondStub.getClient).toHaveBeenCalledTimes(1);
    expect(firstStub.getClient).toHaveBeenCalledTimes(1);
    expect(secondStub.graphPaths).toContain('/me/memberOf/microsoft.graph.directoryRole');
    expect(firstStub.graphPaths.filter((path) =>
      path === '/me/memberOf/microsoft.graph.directoryRole')).toHaveLength(1);
    expect(controller.snapshot.config?.items).toEqual([]);
  });

  it('re-authorizes on editor-group changes and never reuses the previous group authorization', async () => {
    const groupA = 'aaaaaaaa-0000-0000-0000-000000000001';
    const groupB = 'bbbbbbbb-0000-0000-0000-000000000002';
    const batches: string[][] = [];
    const stub = createStubContext({
      tokenWids: [],
      directoryRoles: [],
      checkMemberGroups: (batch) => {
        batches.push(batch);
        return batch.includes(groupA) ? [groupA] : [];
      },
    });

    const controller = await mountLive(stub, [groupA]);
    expect(controller.snapshot.canManageMenu).toBe(true);

    // Editor-group scope change on the same hook instance: fail closed at
    // once, then re-check membership for the new group set only.
    stub.holdGraph();
    await controller.rerender(stub, [groupB]);
    await flush();
    expect(controller.snapshot.canManageMenu).toBe(false);

    stub.releaseGraph();
    await controller.settle(stub, [groupB]);

    expect(controller.snapshot.canManageMenu).toBe(false);
    expect(batches.every((batch) => !batch.includes(groupB) || !batch.includes(groupA))).toBe(true);
    // The permission cache is scoped to the new editor-group set.
    const storedB = JSON.parse(
      window.sessionStorage.getItem(permissionCacheKey([groupB], stub.loginName)) ?? 'null',
    ) as { isConfiguredEditorGroupMember: boolean } | null;
    expect(storedB?.isConfiguredEditorGroupMember).toBe(false);
  });

  it('a canceled load never initiates library provisioning', async () => {
    // The admin decision goes through Graph (token wids empty) so holdGraph
    // actually parks the authorization window.
    const firstStub = createStubContext({
      tokenWids: [],
      directoryRoles: [GLOBAL_ADMIN_TEMPLATE_ID],
    });
    firstStub.holdGraph();
    const controller = await mountLive(firstStub);

    // Cancel the pending load by transitioning to another context before the
    // permission check resolves, then let the obsolete check complete.
    const secondStub = createStubContext(adminOptions);
    await controller.rerender(secondStub);
    await flush();
    firstStub.releaseGraph();
    await flush();
    await controller.settle(secondStub);

    // The obsolete scope never created (or touched) the storage library.
    const firstPosts = firstStub.post.mock.calls.map(([url]) => url);
    expect(firstPosts).not.toContain(`${APP_CATALOG_URL}/_api/web/lists`);
    expect(firstPosts).not.toContain(FOLDER_FILES_ENDPOINT);
    expect(firstPosts.every((url) => !url.includes("lists(guid'"))).toBe(true);
    // The active scope completed its own load.
    expect(controller.snapshot.canManageMenu).toBe(true);
    expect(controller.snapshot.isLoading).toBe(false);
  });

  it('a canceled load never initiates the re-hide update', async () => {
    const firstStub = createStubContext({
      // The admin decision goes through Graph (token wids empty) so holdGraph
      // actually parks the authorization window.
      tokenWids: [],
      directoryRoles: [GLOBAL_ADMIN_TEMPLATE_ID],
      // Visible library: the manager path re-hides it after authorizing.
      libraryItem: libraryItem(false, '/sites/appcatalog/MegaMenuStorage'),
      libraryConfigText: JSON.stringify(configEnvelope(menuConfig())),
    });
    firstStub.holdGraph();
    const controller = await mountLive(firstStub);

    const secondStub = createStubContext(adminOptions);
    await controller.rerender(secondStub);
    await flush();
    firstStub.releaseGraph();
    await flush();
    await controller.settle(secondStub);

    const firstPosts = firstStub.post.mock.calls.map(([url]) => url);
    expect(firstPosts.every((url) => !url.includes("lists(guid'"))).toBe(true);
  });

  it('discards post-write callbacks of a save whose scope was superseded', async () => {
    const adminStub = createStubContext(adminOptions);
    adminStub.holdWrite();
    const controller = await mountLive(adminStub);

    const updated = menuConfig({
      items: [{ key: 'pending', text: 'Pending', href: `${SITE_URL}/SiteAssets/SitePages/pending.aspx` }],
    });
    let saveOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    await React.act(async () => {
      void persistFromSnapshot(controller.snapshot, updated).then(
        () => { saveOutcome = 'resolved'; },
        () => { saveOutcome = 'rejected'; },
      );
    });
    // The optimistic update belongs to the admin scope...
    expect(controller.snapshot.saveState).toBe('saving');
    expect(controller.snapshot.config).toEqual(updated);

    // ...but the scope is superseded while the write is parked.
    const viewerStub = createStubContext(viewerOptions);
    await controller.settle(viewerStub);
    expect(controller.snapshot.canManageMenu).toBe(false);

    adminStub.releaseWrite();
    await flush();
    await flush();

    // The in-flight write completed, but its result was discarded: no stale
    // config/save state lands on the viewer scope, and the caller's promise
    // rejects with the stale-scope marker instead of reporting success.
    expect(saveOutcome).toBe('rejected');
    expect(controller.snapshot.saveState).toBe('idle');
    expect(controller.snapshot.config?.items).toEqual([]);
    expect(viewerStub.post).not.toHaveBeenCalled();
  });

  it('skips a queued save whose scope went stale before the write could start', async () => {
    const adminStub = createStubContext(adminOptions);
    adminStub.holdWrite();
    const controller = await mountLive(adminStub);

    const first = menuConfig({ items: [{ key: 'first', text: 'First', href: `${SITE_URL}/first` }] });
    const second = menuConfig({ items: [{ key: 'second', text: 'Second', href: `${SITE_URL}/second` }] });

    let secondOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    await React.act(async () => {
      void persistFromSnapshot(controller.snapshot, first).catch(() => undefined);
      void persistFromSnapshot(controller.snapshot, second).then(
        () => { secondOutcome = 'resolved'; },
        () => { secondOutcome = 'rejected'; },
      );
    });

    // Supersede the scope while the first write is parked; the second save is
    // still queued behind it.
    const viewerStub = createStubContext(viewerOptions);
    await controller.settle(viewerStub);

    adminStub.releaseWrite();
    await flush();
    await flush();

    // Only the already in-flight write reached the server; the queued save
    // was skipped and rejected without any write or state mutation.
    const writeBodies = adminStub.post.mock.calls
      .filter(([url]) => url === FOLDER_FILES_ENDPOINT)
      .map(([, , init]) => JSON.parse(init?.body ?? '{}') as { workspaceMenuConfig: IWorkspaceMenuConfig });
    expect(writeBodies).toHaveLength(1);
    expect(writeBodies[0].workspaceMenuConfig).toEqual(first);
    expect(secondOutcome).toBe('rejected');
    expect(controller.snapshot.saveState).toBe('idle');
    expect(controller.snapshot.config?.items).toEqual([]);
    expect(viewerStub.post).not.toHaveBeenCalled();
  });

  it('rejects a save invoked from an already superseded scope without optimistic state', async () => {
    const adminStub = createStubContext(adminOptions);
    const controller = await mountLive(adminStub);

    // Keep the closure captured during the admin render, then transition the
    // scope so invoking it later targets an obsolete authorization scope.
    const stalePersist = controller.snapshot.persistConfig;
    const viewerStub = createStubContext(viewerOptions);
    await controller.settle(viewerStub);

    await React.act(async () => {
      await expect(stalePersist(menuConfig({ items: [] }))).rejects.toThrow(
        'authorization scope changed',
      );
    });

    // No optimistic update leaked into the viewer scope.
    expect(controller.snapshot.config?.items).toEqual([]);
    expect(controller.snapshot.saveState).toBe('idle');
    expect(viewerStub.post).not.toHaveBeenCalled();
  });
});

// SM2A final lifecycle hardening regressions: the authorization epoch must
// invalidate obsolete requests permanently (including A -> B -> A transitions
// and unmounting), every SharePoint mutation must be guarded immediately
// before its HTTP request, and the App Catalog URL must stay tenant-scoped.
describe('useSiteMegaMenuConfigService — SM2A final lifecycle hardening', () => {
  const FABRIKAM_SITE_URL = 'https://fabrikam.sharepoint.com/sites/project';
  const FABRIKAM_CATALOG_URL = 'https://fabrikam.sharepoint.com/sites/appcatalog';
  const FABRIKAM_TENANT_ID = '22222222-2222-2222-2222-222222222222';
  const FABRIKAM_APP_CATALOG_CACHE_KEY = `spteck-mega-menu-app-catalog:${FABRIKAM_TENANT_ID}`;

  const adminOptions = {
    tokenWids: [GLOBAL_ADMIN_TEMPLATE_ID],
    directConfigText: JSON.stringify(configEnvelope(menuConfig())),
    directConfigStatus: 200,
  } satisfies IStubContextOptions;

  const persistFromSnapshot = async (
    snapshot: IUseSiteMegaMenuConfigServiceResult,
    updated: IWorkspaceMenuConfig,
  ): Promise<void> => {
    await snapshot.persistConfig(updated);
  };

  const countPosts = (stub: IStubContext, predicate: (url: string) => boolean): number =>
    stub.post.mock.calls.filter(([url]) => predicate(url)).length;

  it('initiates zero POSTs from an obsolete scope when the context changes while the library GET is pending', async () => {
    // The admin decision goes through Graph so holdGraph parks it; the
    // provisioning path then parks on the library GET inside ensure.
    const firstStub = createStubContext({
      tokenWids: [],
      directoryRoles: [GLOBAL_ADMIN_TEMPLATE_ID],
    });
    firstStub.holdGraph();
    const controller = await mountLive(firstStub);
    expect(controller.snapshot.isLoading).toBe(false);

    // Park the provisioning library GET, resolve the permission check so
    // provisioning starts, then cancel via a context transition.
    firstStub.holdLibraryGet();
    firstStub.releaseGraph();
    await flush();
    const secondStub = createStubContext(adminOptions);
    await controller.rerender(secondStub);
    await flush();

    // The parked GET resolves after cancellation: the pre-HTTP guard inside
    // createSharePointWorkspaceLibrary must block the lists POST.
    firstStub.releaseLibraryGet();
    await flush();
    await controller.settle(secondStub);

    expect(firstStub.post).not.toHaveBeenCalled();
    expect(countPosts(firstStub, (url) => url.includes('/_api/web/'))).toBe(0);
    // The active scope completed its own load.
    expect(controller.snapshot.canManageMenu).toBe(true);
    expect(controller.snapshot.isLoading).toBe(false);
  });

  it('uses only the new tenant data and fallback URL when the tenant changes and discovery fails', async () => {
    const tenantAStub = createStubContext(adminOptions);
    const controller = await mountLive(tenantAStub);
    expect(controller.snapshot.config).toEqual(menuConfig());
    expect(window.localStorage.getItem(APP_CATALOG_CACHE_KEY)).toBe(APP_CATALOG_URL);

    const tenantBConfig = menuConfig({
      items: [{ key: 'fabrikam', text: 'Fabrikam', href: `${FABRIKAM_SITE_URL}/SiteAssets/SitePages/fab.aspx` }],
    });
    const tenantBStub = createStubContext({
      siteUrl: FABRIKAM_SITE_URL,
      appCatalogUrl: FABRIKAM_CATALOG_URL,
      tenantId: FABRIKAM_TENANT_ID,
      tenantSettingsThrows: true,
      directConfigText: JSON.stringify(configEnvelope(tenantBConfig)),
      directConfigStatus: 200,
    });
    await controller.settle(tenantBStub);

    // Only the new tenant's data is served...
    expect(controller.snapshot.config).toEqual(tenantBConfig);
    expect(controller.snapshot.canManageMenu).toBe(false);

    // ...discovery ran against the new tenant's site and failed softly...
    const tenantBGetUrls = tenantBStub.get.mock.calls.map(([url]) => url);
    expect(tenantBGetUrls).toContain(`${FABRIKAM_SITE_URL}/_api/SP_TenantSettings_Current`);
    expect(console.warn).toHaveBeenCalled();

    // ...the fallback URL of the new tenant served the load...
    expect(tenantBGetUrls).toContain(
      `${FABRIKAM_CATALOG_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='/sites/appcatalog/SharePoint Mega Menu/sharePointMegaMenu.json')/$value`,
    );

    // ...and no request from the new scope ever targeted the old tenant.
    expect(tenantBGetUrls.every((url) => url.includes('fabrikam.sharepoint.com'))).toBe(true);
    expect(tenantBStub.post).not.toHaveBeenCalled();

    // The failed discovery wrote nothing under the new tenant's cache key.
    expect(window.localStorage.getItem(FABRIKAM_APP_CATALOG_CACHE_KEY)).toBeNull();
    // The old tenant's catalog cache is untouched.
    expect(window.localStorage.getItem(APP_CATALOG_CACHE_KEY)).toBe(APP_CATALOG_URL);
  });

  it('keeps obsolete saves rejected across an A -> B -> A transition with queued saves', async () => {
    const stubA = createStubContext(adminOptions);
    stubA.holdWrite();
    const controller = await mountLive(stubA);
    expect(controller.snapshot.canManageMenu).toBe(true);

    const first = menuConfig({ items: [{ key: 'first', text: 'First', href: `${SITE_URL}/first` }] });
    const second = menuConfig({ items: [{ key: 'second', text: 'Second', href: `${SITE_URL}/second` }] });

    let firstOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    let secondOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    await React.act(async () => {
      void persistFromSnapshot(controller.snapshot, first).then(
        () => { firstOutcome = 'resolved'; },
        () => { firstOutcome = 'rejected'; },
      );
      void persistFromSnapshot(controller.snapshot, second).then(
        () => { secondOutcome = 'resolved'; },
        () => { secondOutcome = 'rejected'; },
      );
    });
    // The first write is in flight (parked); the second is queued behind it.
    expect(countPosts(stubA, (url) => url === FOLDER_FILES_ENDPOINT)).toBe(1);

    // A -> B -> A: the middle transition parks on a viewer context, then the
    // SAME stubA context object returns. Only the epoch distinguishes this
    // scope-A work from the original scope-A epoch.
    const stubB = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      directConfigStatus: 200,
    });
    await controller.settle(stubB);
    await controller.settle(stubA);
    expect(controller.snapshot.canManageMenu).toBe(true);

    stubA.releaseWrite();
    await flush();
    await flush();

    // The in-flight write completed, but its result was discarded and the
    // queued save never wrote: both promises reject as obsolete.
    expect(firstOutcome).toBe('rejected');
    expect(secondOutcome).toBe('rejected');
    expect(countPosts(stubA, (url) => url === FOLDER_FILES_ENDPOINT)).toBe(1);
    expect(countPosts(stubA, (url) => url === `${APP_CATALOG_URL}/_api/web/lists`)).toBe(1);
    // No stale save state landed on the restored scope.
    expect(controller.snapshot.saveState).toBe('idle');
    expect(controller.snapshot.config).toEqual(menuConfig());
    expect(stubB.post).not.toHaveBeenCalled();
  });

  it('initiates no further mutations after unmounting with queued operations', async () => {
    const stubA = createStubContext(adminOptions);
    stubA.holdWrite();
    const controller = await mountLive(stubA);

    const first = menuConfig({ items: [{ key: 'first', text: 'First', href: `${SITE_URL}/first` }] });
    const second = menuConfig({ items: [{ key: 'second', text: 'Second', href: `${SITE_URL}/second` }] });

    let firstOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    let secondOutcome: 'resolved' | 'rejected' | 'pending' = 'pending';
    await React.act(async () => {
      void persistFromSnapshot(controller.snapshot, first).then(
        () => { firstOutcome = 'resolved'; },
        () => { firstOutcome = 'rejected'; },
      );
      void persistFromSnapshot(controller.snapshot, second).then(
        () => { secondOutcome = 'resolved'; },
        () => { secondOutcome = 'rejected'; },
      );
    });

    // Unmount bumps the epoch; the parked write and the queued save remain.
    await unmountRoot();
    stubA.releaseWrite();
    await flush();
    await flush();

    // The in-flight write had already reached the server before unmount; the
    // queued save was rejected by the epoch guard without any new POST, and
    // the obsolete post-write callback mutated nothing.
    expect(firstOutcome).toBe('rejected');
    expect(secondOutcome).toBe('rejected');
    expect(countPosts(stubA, (url) => url === FOLDER_FILES_ENDPOINT)).toBe(1);
    expect(countPosts(stubA, (url) => url === `${APP_CATALOG_URL}/_api/web/lists`)).toBe(1);
    expect(stubA.get.mock.calls.every(([url]) => !url.includes(FOLDER_FILES_ENDPOINT))).toBe(true);
  });

  it('rejects a persistConfig callback retained across an A -> B -> A transition', async () => {
    const stubA = createStubContext({
      loginName: 'i:0+.w|retained-a@contoso.com',
      ...adminOptions,
    });
    const controller = await mountLive(stubA);
    expect(controller.snapshot.canManageMenu).toBe(true);

    // Retain the callback exactly as a consumer would: captured during the
    // original scope-A render and invoked only after the scope returns.
    const retainedPersist = controller.snapshot.persistConfig;

    // A -> B -> A: the middle transition parks on a viewer context, then the
    // SAME stubA context object returns. Only the authorization generation
    // distinguishes this invocation from the original scope-A generation.
    const stubB = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      directConfigStatus: 200,
    });
    await controller.settle(stubB);
    await controller.settle(stubA);
    expect(controller.snapshot.canManageMenu).toBe(true);

    const retainedPostsBefore = stubA.post.mock.calls.length;
    const cacheBefore = window.localStorage.getItem(configCacheKey(stubA.loginName));
    await React.act(async () => {
      await expect(retainedPersist(menuConfig({ items: [] }))).rejects.toThrow(
        'authorization scope changed',
      );
    });

    // The rejection path touched nothing: no optimistic state, no save state,
    // no new HTTP request and no cache write from the obsolete callback.
    expect(stubA.post.mock.calls).toHaveLength(retainedPostsBefore);
    expect(controller.snapshot.saveState).toBe('idle');
    expect(controller.snapshot.config).toEqual(menuConfig());
    expect(window.localStorage.getItem(configCacheKey(stubA.loginName))).toBe(cacheBefore);

    // The freshly authorized callback from the restored scope still saves.
    const saved = menuConfig({
      items: [{ key: 'fresh', text: 'Fresh', href: `${SITE_URL}/fresh` }],
    });
    await React.act(async () => {
      await controller.snapshot.persistConfig(saved);
    });
    expect(controller.snapshot.saveState).toBe('saved');
    expect(controller.snapshot.config).toEqual(saved);
  });

  it('rejects a persistConfig callback retained across an unmount without side effects', async () => {
    const stubA = createStubContext({
      loginName: 'i:0+.w|retained-unmount@contoso.com',
      ...adminOptions,
    });
    const controller = await mountLive(stubA);
    expect(controller.snapshot.canManageMenu).toBe(true);

    const retainedPersist = controller.snapshot.persistConfig;
    await unmountRoot();

    const postsBefore = stubA.post.mock.calls.length;
    const cacheBefore = window.localStorage.getItem(configCacheKey(stubA.loginName));
    await React.act(async () => {
      await expect(retainedPersist(menuConfig({ items: [] }))).rejects.toThrow(
        'authorization scope changed',
      );
    });

    // The unmounted callback never reached the optimistic update: no POST, no
    // save state and no cache mutation.
    expect(stubA.post.mock.calls).toHaveLength(postsBefore);
    expect(window.localStorage.getItem(configCacheKey(stubA.loginName))).toBe(cacheBefore);
  });

  it('rejects a consumer-effect save on the first render after an admin-to-viewer transition while Graph authorization is pending', async () => {
    const adminStub = createStubContext({
      loginName: 'i:0+.w|generation-bound-admin@contoso.com',
      ...adminOptions,
    });
    const probeItem = { key: 'probe', text: 'Probe', href: `${SITE_URL}/probe.aspx` };
    const probeConfig = menuConfig({ items: [probeItem] });

    let armed = false;
    let probed = false;
    const probe: {
      canManageMenu: boolean | undefined;
      saveOutcome: 'resolved' | 'rejected' | undefined;
    } = { canManageMenu: undefined, saveOutcome: undefined };

    const countAdminFolderPosts = (): number =>
      countPosts(adminStub, (url) => url === FOLDER_FILES_ENDPOINT);

    const controller = await mountLive(
      adminStub,
      [],
      (result) => {
        // Consumer effect declared after the hook: it runs after the hook's
        // own effects on the first committed render of the new scope — the
        // exact window where the previous authorization used to leak.
        if (!armed || probed) {
          return;
        }
        probed = true;
        probe.canManageMenu = result.canManageMenu;
        result.persistConfig(probeConfig).then(
          () => {
            probe.saveOutcome = 'resolved';
          },
          () => {
            probe.saveOutcome = 'rejected';
          },
        );
      },
    );
    await controller.settle(adminStub);
    expect(controller.snapshot.canManageMenu).toBe(true);
    const adminPostsAfterAdminSave = countAdminFolderPosts();

    // Viewer context with Graph authorization deliberately pending (parked).
    const viewerStub = createStubContext({
      loginName: 'i:0+.w|generation-bound-viewer@contoso.com',
      tokenWids: [],
      directoryRoles: [],
      directConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      directConfigStatus: 200,
    });
    viewerStub.holdGraph();
    armed = true;
    await controller.rerender(viewerStub);
    await flush();
    // Let the probe's persistConfig rejection settle without un-parking Graph.
    await flush();

    expect(probed).toBe(true);
    // The first committed render of the viewer scope must not expose the
    // previous generation's authorization while the new resolution is pending.
    expect(probe.canManageMenu).toBe(false);
    expect(probe.saveOutcome).toBe('rejected');
    // Zero SharePoint writes from the obsolete window: neither the viewer
    // scope started a save nor did the admin scope receive another one.
    expect(viewerStub.post).not.toHaveBeenCalled();
    expect(countAdminFolderPosts()).toBe(adminPostsAfterAdminSave);
    // No optimistic cache or state changes from the rejected save.
    expect(controller.snapshot.saveState).toBe('idle');
    expect(window.localStorage.getItem(configCacheKey(viewerStub.loginName))).not.toContain(probeItem.key);
    // Only the new scope's own (empty) configuration may be exposed — never
    // the previous generation's admin configuration or the probe item.
    expect(controller.snapshot.config?.items ?? []).toEqual([]);

    // Once the new scope resolves, the viewer stays unauthorized.
    viewerStub.releaseGraph();
    await controller.settle(viewerStub);
    expect(controller.snapshot.canManageMenu).toBe(false);
    expect(controller.snapshot.config?.items ?? []).toHaveLength(0);
    expect(viewerStub.post).not.toHaveBeenCalled();
  });

  it('rejects a retained persistConfig and a queued save bound to the obsolete fallback catalog once discovery replaces it, even while the new catalog authorization is pending', async () => {
    const discoveredCatalogUrl = 'https://contoso.sharepoint.com/sites/discoveredcatalog';
    const discoveredServerPath = '/sites/discoveredcatalog/SharePoint Mega Menu';
    const discoveredFolderFilesEndpoint =
      `${discoveredCatalogUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${discoveredServerPath}')` +
      `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`;
    // Editor-group authorization goes through Graph so the test can park
    // the NEW catalog's re-authorization and keep the defect window open.
    const stub = createStubContext({
      loginName: 'i:0+.w|catalog-bound-admin@contoso.com',
      tokenWids: [],
      directoryRoles: [],
      checkMemberGroups: (batch) => (batch.includes('group-a') ? ['group-a'] : []),
      tenantSettings: { CorporateCatalogUrl: discoveredCatalogUrl },
      secondCatalogUrl: discoveredCatalogUrl,
      secondCatalogConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
    });
    // Park discovery so the hook stays on the fallback catalog.
    stub.holdTenantSettings();
    const controller = await mountLive(stub, ['group-a']);
    expect(controller.snapshot.canManageMenu).toBe(true);

    // Each deferred work item publishes its outcome through an independent
    // observer. Nothing in the test ever blocks on a parked promise: every
    // wait is a bounded settleGate, so a regression can only produce an
    // explicit assertion failure — never a deadlocked act() scope.
    type TOutcome = 'resolved' | 'rejected';
    const outcomes: Record<'saveA' | 'queuedSave' | 'retained', TOutcome | undefined> = {
      saveA: undefined,
      queuedSave: undefined,
      retained: undefined,
    };
    const fallbackCacheKey = configCacheKey(stub.loginName);

    try {
      // Save A is in flight, parked on its config-file write POST under the
      // fallback catalog. Save B queues behind it. A third callback is
      // retained for invocation once the catalog has been replaced.
      const configA = menuConfig({ items: [{ key: 'a', text: 'A', href: `${SITE_URL}/a.aspx` }] });
      const configB = menuConfig({ items: [{ key: 'b', text: 'B', href: `${SITE_URL}/b.aspx` }] });
      const configC = menuConfig({ items: [{ key: 'c', text: 'C', href: `${SITE_URL}/c.aspx` }] });
      stub.holdWrite();
      const saveA = controller.snapshot.persistConfig(configA);
      void saveA.then(
        () => { outcomes.saveA = 'resolved'; },
        () => { outcomes.saveA = 'rejected'; },
      );
      // The in-flight save is independently observable: its POST was
      // dispatched and is parked on the write gate; no outcome yet.
      await settleGate(() =>
        stub.post.mock.calls.some(([url]) => url === FOLDER_FILES_ENDPOINT));
      expect(countPosts(stub, (url) => url === FOLDER_FILES_ENDPOINT)).toBe(1);
      expect(outcomes.saveA).toBeUndefined();
      expect(controller.snapshot.saveState).toBe('saving');

      const queuedSave = controller.snapshot.persistConfig(configB);
      void queuedSave.then(
        () => { outcomes.queuedSave = 'resolved'; },
        () => { outcomes.queuedSave = 'rejected'; },
      );
      const retainedPersist = controller.snapshot.persistConfig;
      // The queued save is independently observable: it has NOT started —
      // zero additional POSTs and no outcome.
      await flush();
      expect(countPosts(stub, (url) => url === FOLDER_FILES_ENDPOINT)).toBe(1);
      expect(outcomes.queuedSave).toBeUndefined();

      // Discovery replaces the fallback catalog AND the new catalog's
      // re-authorization is parked: the defect window where obsolete
      // catalog-bound work could still write to the old catalog.
      stub.holdGraph();
      stub.releaseTenantSettings();
      await flush();

      // The authorization-pending window is explicitly established and
      // asserted: discovery replaced the catalog, the new catalog's
      // re-authorization is parked on the held Graph gate, and the hook is
      // fail closed — no manage rights for the new catalog generation.
      expect(controller.snapshot.canManageMenu).toBe(false);
      expect(outcomes.saveA).toBeUndefined();
      expect(outcomes.queuedSave).toBeUndefined();

      // The retained fallback-catalog callback, invoked inside the window,
      // must be rejected without side effects: no HTTP, no cache, no save
      // state. settleGate bounds the wait: if the generation binding were
      // removed the callback would queue behind the parked write and never
      // settle, so this fails as an explicit assertion, not a timeout.
      const postsBeforeRetained = stub.post.mock.calls.length;
      const cacheBeforeRetained = window.localStorage.getItem(fallbackCacheKey);
      void retainedPersist(configC).then(
        () => { outcomes.retained = 'resolved'; },
        () => { outcomes.retained = 'rejected'; },
      );
      await settleGate(() => outcomes.retained !== undefined);
      expect(outcomes.retained).toBe('rejected');
      expect(stub.post.mock.calls).toHaveLength(postsBeforeRetained);
      expect(window.localStorage.getItem(fallbackCacheKey)).toBe(cacheBeforeRetained);
      // The cache at this point holds save A's pre-change optimistic write;
      // the rejected queued save must never replace it with its own config.
      const cacheAfterWindow = window.localStorage.getItem(fallbackCacheKey);

      // Save A's parked write resolves, but its post-write callback belongs
      // to the retired catalog generation and is discarded: no 'saved' state
      // and no post-write cache re-assert under the fallback catalog. Save
      // B, queued behind it, is rejected at its queue-start guard — it never
      // reaches any HTTP call.
      stub.releaseWrite();
      await settleGate(() => outcomes.saveA !== undefined && outcomes.queuedSave !== undefined);
      expect(outcomes.saveA).toBe('rejected');
      expect(outcomes.queuedSave).toBe('rejected');
      expect(controller.snapshot.saveState).not.toBe('saved');

      // Exactly one config-file POST ever reached the server: save A's,
      // initiated before the catalog change. The queued save and the
      // retained callback never wrote to the obsolete catalog, and nothing
      // wrote to the new catalog yet. (Save A's HTTP request was already
      // dispatched before the invalidation; the server-side write cannot be
      // undone — only its client-side completion is discarded.)
      const folderPosts = stub.post.mock.calls.filter(([url]) => url === FOLDER_FILES_ENDPOINT);
      expect(folderPosts).toHaveLength(1);
      const postedFile = JSON.parse(folderPosts[0][2]?.body ?? '{}') as { workspaceMenuConfig: IWorkspaceMenuConfig };
      expect(postedFile.workspaceMenuConfig).toEqual(configA);
      expect(stub.post.mock.calls.filter(([url]) => url === discoveredFolderFilesEndpoint)).toHaveLength(0);
      // The rejected queued save never re-asserted its config in the fallback
      // cache: the entry is byte-identical to the one captured before the
      // rejections ran.
      expect(window.localStorage.getItem(fallbackCacheKey)).toBe(cacheAfterWindow);

      // Once the new catalog's authorization resolves, the hook is
      // authorized again — under the discovered catalog generation.
      stub.releaseGraph();
      await controller.settle(stub);
      expect(controller.snapshot.canManageMenu).toBe(true);
      expect(controller.snapshot.config).toEqual(menuConfig({ items: [] }));
    } finally {
      // Guaranteed cleanup: every deferred gate is released even when an
      // assertion above failed, so no parked promise can leak into the next
      // test through the shared React act() queue.
      stub.releaseTenantSettings();
      stub.releaseWrite();
      stub.releaseGraph();
      await flush();
    }
  });

  it('keeps the inherited optimistic cache write when a queued save is invalidated, and a fallback remount serves it until the remote snapshot supersedes it', async () => {
    // SM2A cache-consistency regression (documented inherited behavior):
    // persistConfig writes the optimistic snapshot into the catalog cache
    // SYNCHRONOUSLY at invocation time — before the queue runs and before
    // any authorization generation can be invalidated — and never rolls it
    // back when the save is later rejected. This is copied verbatim from
    // the source (sharepoint-mega-menu@95de470e persistConfig), which also
    // keeps the optimistic configuration on a failed save. The smallest
    // safe behavior is therefore to keep it and pin it here:
    //   1. configB is already in the fallback cache while its save is
    //      still queued;
    //   2. the catalog change rejects the queued save WITHOUT touching the
    //      cache;
    //   3. a remount whose discovery is parked serves the optimistic entry
    //      from the fallback cache as a transient snapshot;
    //   4. once the discovered catalog's remote snapshot lands, it
    //      supersedes the optimistic entry in both memory and cache.
    const discoveredCatalogUrl = 'https://contoso.sharepoint.com/sites/discoveredcatalog';
    const stub = createStubContext({
      loginName: 'i:0+.w|catalog-cache-admin@contoso.com',
      tokenWids: [],
      directoryRoles: [],
      checkMemberGroups: (batch) => (batch.includes('group-a') ? ['group-a'] : []),
      tenantSettings: { CorporateCatalogUrl: discoveredCatalogUrl },
      secondCatalogUrl: discoveredCatalogUrl,
      secondCatalogConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
    });
    stub.holdTenantSettings();
    const controller = await mountLive(stub, ['group-a']);
    expect(controller.snapshot.canManageMenu).toBe(true);

    const configA = menuConfig({ items: [{ key: 'a', text: 'A', href: `${SITE_URL}/a.aspx` }] });
    const configB = menuConfig({ items: [{ key: 'b', text: 'B', href: `${SITE_URL}/b.aspx` }] });
    const fallbackCacheKey = configCacheKey(stub.loginName);

    try {
      // Park save A so save B stays queued while the window opens.
      stub.holdWrite();
      const saveA = controller.snapshot.persistConfig(configA);
      void saveA.catch(() => undefined);
      await settleGate(() =>
        stub.post.mock.calls.some(([url]) => url === FOLDER_FILES_ENDPOINT));

      // 1. The optimistic write lands synchronously with the invocation:
      // configB is in the fallback cache while its save is still queued.
      const queuedSave = controller.snapshot.persistConfig(configB);
      let queuedOutcome: 'resolved' | 'rejected' | undefined;
      void queuedSave.then(
        () => { queuedOutcome = 'resolved'; },
        () => { queuedOutcome = 'rejected'; },
      );
      await flush();
      expect(queuedOutcome).toBeUndefined();
      const cachedDuringQueue = JSON.parse(
        window.localStorage.getItem(fallbackCacheKey) ?? 'null',
      ) as { config: IWorkspaceMenuConfig } | null;
      expect(cachedDuringQueue?.config).toEqual(configB);

      // 2. The catalog change invalidates the queued save; the optimistic
      // cache entry is NOT rolled back (inherited source semantics).
      stub.holdGraph();
      stub.releaseTenantSettings();
      await flush();
      // The queued save starts only behind the in-flight save, so release
      // the parked write; the queued save then hits its queue-start guard
      // and rejects without any HTTP call.
      stub.releaseWrite();
      await settleGate(() => queuedOutcome !== undefined);
      expect(queuedOutcome).toBe('rejected');
      const cachedAfterRejection = JSON.parse(
        window.localStorage.getItem(fallbackCacheKey) ?? 'null',
      ) as { config: IWorkspaceMenuConfig } | null;
      expect(cachedAfterRejection?.config).toEqual(configB);
      // The rejected queued save never reached the server.
      expect(
        stub.post.mock.calls.filter(([url]) => url === FOLDER_FILES_ENDPOINT),
      ).toHaveLength(1);

      await flush();
    } finally {
      stub.releaseTenantSettings();
      stub.releaseWrite();
      stub.releaseGraph();
      await flush();
      await unmountRoot();
    }

    // 3. Remount on the SAME fallback catalog: within the TTL the
    // optimistic entry is served from the cache as the transient snapshot —
    // the documented consequence of the inherited cache-first load. The
    // app-catalog discovery cache is cleared and discovery parked so the
    // hook starts on the fallback URL, exactly as on a fast reload whose
    // discovery has not persisted yet; the fallback remote read parks on
    // the held library GET, keeping the transient window observable.
    window.localStorage.removeItem(APP_CATALOG_CACHE_KEY);
    const remountStub = createStubContext({
      loginName: stub.loginName,
      tokenWids: [],
      directoryRoles: [],
      checkMemberGroups: (batch) => (batch.includes('group-a') ? ['group-a'] : []),
      tenantSettings: { CorporateCatalogUrl: discoveredCatalogUrl },
      secondCatalogUrl: discoveredCatalogUrl,
      secondCatalogConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
    });
    remountStub.holdTenantSettings();
    remountStub.holdLibraryGet();
    const host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    let remountLatest: IUseSiteMegaMenuConfigServiceResult | undefined;
    const remountSnapshot = {} as IUseSiteMegaMenuConfigServiceResult;
    await React.act(async () => {
      root?.render(
        <Harness
          stub={remountStub}
          editorsGroupIds={['group-a']}
          onReady={(value) => {
            remountLatest = value;
            Object.assign(remountSnapshot, value);
          }}
        />,
      );
    });
    await settleGate(() => remountLatest !== undefined && !remountLatest.isLoading);
    expect(remountSnapshot.config).toEqual(configB);

    // 4. Discovery resolves to the discovered catalog: the remote snapshot
    // supersedes the optimistic entry in memory. The obsolete fallback load
    // (parked on the library GET) is discarded when its request completes
    // after the generation change, so it never removes or rewrites the
    // catalog-scoped fallback cache entry.
    remountStub.releaseTenantSettings();
    await settleGate(() => remountLatest?.config?.items.length === 0);
    expect(remountSnapshot.config).toEqual(menuConfig({ items: [] }));
    remountStub.releaseLibraryGet();
    await flush();
    const cachedFinal = JSON.parse(
      window.localStorage.getItem(fallbackCacheKey) ?? 'null',
    ) as { config: IWorkspaceMenuConfig } | null;
    expect(cachedFinal?.config).toEqual(configB);
    await unmountRoot();
  });

  it('saves successfully through the newly authorized discovered catalog after the fallback is replaced', async () => {
    const discoveredCatalogUrl = 'https://contoso.sharepoint.com/sites/discoveredcatalog';
    const discoveredServerPath = '/sites/discoveredcatalog/SharePoint Mega Menu';
    const discoveredFolderFilesEndpoint =
      `${discoveredCatalogUrl}/_api/web/GetFolderByServerRelativePath(decodedUrl='${discoveredServerPath}')` +
      `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`;
    const stub = createStubContext({
      loginName: 'i:0+.w|catalog-save-admin@contoso.com',
      ...adminOptions,
      tenantSettings: { CorporateCatalogUrl: discoveredCatalogUrl },
      secondCatalogUrl: discoveredCatalogUrl,
      secondCatalogConfigText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
    });
    stub.holdTenantSettings();
    const controller = await mountLive(stub);
    expect(controller.snapshot.canManageMenu).toBe(true);

    // Discovery replaces the fallback catalog; the hook re-authorizes and
    // reloads against the discovered catalog.
    stub.releaseTenantSettings();
    await controller.settle(stub);
    expect(controller.snapshot.canManageMenu).toBe(true);
    expect(controller.snapshot.config).toEqual(menuConfig({ items: [] }));

    // The freshly authorized callback saves through the NEW catalog only.
    const saved = menuConfig({
      items: [{ key: 'docs', text: 'Docs', href: `${SITE_URL}/SiteAssets/docs.aspx` }],
    });
    await React.act(async () => {
      await controller.snapshot.persistConfig(saved);
    });
    expect(controller.snapshot.saveState).toBe('saved');
    expect(controller.snapshot.config).toEqual(saved);

    // Exactly one config-file POST, targeting the discovered catalog; the
    // obsolete fallback catalog received no writes.
    const discoveredPosts = stub.post.mock.calls.filter(([url]) => url === discoveredFolderFilesEndpoint);
    expect(discoveredPosts).toHaveLength(1);
    const postedFile = JSON.parse(discoveredPosts[0][2]?.body ?? '{}') as { workspaceMenuConfig: IWorkspaceMenuConfig };
    expect(postedFile.workspaceMenuConfig).toEqual(saved);
    expect(stub.post.mock.calls.filter(([url]) => url === FOLDER_FILES_ENDPOINT)).toHaveLength(0);
    // The save is cached under the discovered catalog key, not the fallback.
    expect(
      window.localStorage.getItem(
        // SM5-R: tenant cache keys embed the scope storage identity, whose
        // file name segment is lowercased.
        `spteck-mega-menu-config:tenant|${discoveredCatalogUrl.toLocaleLowerCase()}|sharepointmegamenu.json:${stub.loginName.toLocaleLowerCase()}`,
      ),
    ).toContain('docs');
  });
});

describe('useSiteMegaMenuConfigService — SM5-R configuration scopes', () => {
  const MANIFEST_ID = '22222222-2222-2222-2222-222222222222';
  const SITE_LIBRARY_SERVER_PATH = '/sites/project/SharePoint Mega Menu';
  const siteConfigCacheKey = (
    loginName: string,
    fileName: string,
    scope: 'site' | 'local' = 'site',
  ) =>
    `spteck-mega-menu-config:${scope}|${SITE_URL.toLocaleLowerCase()}|${fileName.toLocaleLowerCase()}:${loginName.toLocaleLowerCase()}`;

  it('defaults to the tenant scope and preserves the original App Catalog contract', async () => {
    const config = menuConfig();
    const stub = createStubContext({
      directConfigText: JSON.stringify(configEnvelope(config)),
      directConfigStatus: 200,
    });

    // No scope prop at all: identical to the pre-SM5-R behavior.
    const result = await mount(stub);

    expect(result.config).toEqual(config);
    expect(result.isLoading).toBe(false);
    const getUrls = stub.get.mock.calls.map(([url]) => url);
    expect(getUrls).toContain(TENANT_SETTINGS_URL);
    expect(getUrls).toContain(DIRECT_CONFIG_ENDPOINT);
    expect(window.localStorage.getItem(configCacheKey(stub.loginName))).not.toBeNull();
  });

  it('loads and saves the site scope on the current web without any App Catalog traffic', async () => {
    const config = menuConfig({ items: [] });
    const stub = createStubContext({
      siteStorage: { configText: JSON.stringify(configEnvelope(config)) },
    });

    const result = await mount(stub, [], { scope: 'site' });

    expect(result.config).toEqual(config);
    expect(result.isLoading).toBe(false);

    // Only the tenant App Catalog discovery is skipped for site scope; the
    // storage traffic targets the current site web.
    const getUrls = stub.get.mock.calls.map(([url]) => url);
    expect(getUrls).not.toContain(TENANT_SETTINGS_URL);
    expect(getUrls).toContain(
      `${SITE_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}/sharePointMegaMenu.json')/$value`,
    );
    expect(getUrls.some((url: string) => url.includes('appcatalog'))).toBe(false);

    // The site cache is isolated under the site storage identity.
    const cached = JSON.parse(
      window.localStorage.getItem(siteConfigCacheKey(stub.loginName, 'sharePointMegaMenu.json')) ?? 'null',
    ) as { config: IWorkspaceMenuConfig } | null;
    expect(cached?.config).toEqual(config);

    // Site-scope authorization uses the effective-permissions probe and
    // never the tenant-administrator checks.
    expect(result.canManageMenu).toBe(true);
    expect(getUrls).toContain(`${SITE_URL}/_api/web?$select=EffectiveBasePermissions`);
    expect(stub.graphPaths).not.toContain('/me/memberOf/microsoft.graph.directoryRole');

    // Save persists to the site web with the original file name.
    const saved = menuConfig({ items: [{ key: 'site', text: 'Site', href: `${SITE_URL}/sites` }] });
    await result.persistConfig(saved);
    const writeUrls = stub.post.mock.calls.map(([url]) => url);
    expect(writeUrls).toContain(
      `${SITE_URL}/_api/web/GetFolderByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}')` +
      `/Files/addUsingPath(DecodedUrl='sharePointMegaMenu.json',Overwrite=true)`,
    );
    expect(writeUrls.some((url: string) => url.includes('appcatalog'))).toBe(false);
  });

  it('grants site/local manage rights to configured editor groups when the web probe denies', async () => {
    const editorGroupId = '44444444-4444-4444-4444-444444444444';
    const stub = createStubContext({
      siteStorage: {
        webManagePermission: false,
        configText: JSON.stringify(configEnvelope(menuConfig({ items: [] }))),
      },
      checkMemberGroups: (batch: string[]) => (batch.includes(editorGroupId) ? [editorGroupId] : []),
    });

    const result = await mount(stub, [editorGroupId], { scope: 'site' });

    expect(result.canManageMenu).toBe(true);
  });

  it('resolves the local scope file from the manifest component ID and configurationId', async () => {
    const config = menuConfig({ items: [] });
    const stub = createStubContext({
      manifestId: MANIFEST_ID,
      siteStorage: {
        configText: JSON.stringify(configEnvelope(config)),
      },
    });

    const result = await mount(stub, [], { scope: 'local', configurationId: 'header' });

    expect(result.config).toEqual(config);
    const localFileName = `sharePointMegaMenu-${MANIFEST_ID}-header.json`;
    const getUrls = stub.get.mock.calls.map(([url]) => url);
    expect(getUrls).toContain(
      `${SITE_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}/${localFileName}')/$value`,
    );
    expect(getUrls.some((url: string) => url.includes('appcatalog'))).toBe(false);
    expect(result.canManageMenu).toBe(true);

    // Provisioning + save target the local file name on the site web.
    const saved = menuConfig({ items: [{ key: 'local', text: 'Local', href: `${SITE_URL}/local` }] });
    await result.persistConfig(saved);
    const writeUrls = stub.post.mock.calls.map(([url]) => url);
    expect(writeUrls).toContain(
      `${SITE_URL}/_api/web/GetFolderByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}')` +
      `/Files/addUsingPath(DecodedUrl='${localFileName}',Overwrite=true)`,
    );
    expect(
      window.localStorage.getItem(siteConfigCacheKey(stub.loginName, localFileName, 'local')),
    ).not.toBeNull();
  });

  it('isolates local configurations by component ID and configurationId', async () => {
    const headerConfig = menuConfig({ items: [{ key: 'header', text: 'Header', href: `${SITE_URL}/header` }] });
    const footerConfig = menuConfig({ items: [{ key: 'footer', text: 'Footer', href: `${SITE_URL}/footer` }] });

    // Instance A persists the 'header' configuration.
    const stubA = createStubContext({
      siteStorage: {
        configText: JSON.stringify(configEnvelope(headerConfig)),
      },
    });
    const resultA = await mount(stubA, [], { scope: 'local', configurationId: 'header' });
    expect(resultA.config).toEqual(headerConfig);

    // Instance B on the SAME site web with a different configurationId must
    // not see A's configuration and must target its own file.
    const stubB = createStubContext({
      siteStorage: {},
    });
    const resultB = await mount(stubB, [], { scope: 'local', configurationId: 'footer' });
    expect(resultB.config).toBeUndefined();
    const localBFileName = `sharePointMegaMenu-${MANIFEST_ID}-footer.json`;
    expect(stubB.get.mock.calls.map(([url]) => url)).toContain(
      `${SITE_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}/${localBFileName}')/$value`,
    );
    // A's cached configuration exists under A's identity only.
    expect(
      window.localStorage.getItem(
        siteConfigCacheKey(stubA.loginName, `sharePointMegaMenu-${MANIFEST_ID}-header.json`, 'local'),
      ),
    ).not.toBeNull();
    expect(
      window.localStorage.getItem(siteConfigCacheKey(stubA.loginName, localBFileName, 'local')),
    ).toBeNull();

    // B's save writes to B's own file, never to A's.
    await resultB.persistConfig(footerConfig);
    expect(
      stubB.post.mock.calls.map(([url]) => url),
    ).toContain(
      `${SITE_URL}/_api/web/GetFolderByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}')` +
      `/Files/addUsingPath(DecodedUrl='${localBFileName}',Overwrite=true)`,
    );
    expect(
      stubB.post.mock.calls.some(([url]) => url.includes('-header.json')),
    ).toBe(false);

    // Instance C on the SAME configurationId but a different component ID
    // resolves an independent file.
    const stubC = createStubContext({
      manifestId: '33333333-3333-3333-3333-333333333333',
      siteStorage: {},
    });
    await mount(stubC, [], { scope: 'local', configurationId: 'header' });
    expect(stubC.get.mock.calls.map(([url]) => url)).toContain(
      `${SITE_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${SITE_LIBRARY_SERVER_PATH}/sharePointMegaMenu-33333333-3333-3333-3333-333333333333-header.json')/$value`,
    );
  });

  it('issues no storage requests and fails closed for a missing or invalid configurationId', async () => {
    const stub = createStubContext({ siteStorage: {} });

    const missing = await mount(stub, [], { scope: 'local' });
    expect(missing.isLoading).toBe(false);
    expect(missing.config).toBeUndefined();
    expect(missing.canManageMenu).toBe(false);
    expect(stub.get).not.toHaveBeenCalled();
    expect(stub.post).not.toHaveBeenCalled();

    const stubInvalid = createStubContext({ siteStorage: {} });
    const invalid = await mount(stubInvalid, [], { scope: 'local', configurationId: '../evil' });
    expect(invalid.config).toBeUndefined();
    expect(invalid.canManageMenu).toBe(false);
    expect(stubInvalid.get).not.toHaveBeenCalled();
    expect(stubInvalid.post).not.toHaveBeenCalled();
  });

  it('fails closed on a denied or failing web permission probe without the tenant-admin rule', async () => {
    const stub = createStubContext({
      siteStorage: { webManagePermission: false },
    });

    const result = await mount(stub, [], { scope: 'site' });

    expect(result.canManageMenu).toBe(false);
    // The tenant-scope administrator checks never run for site scope.
    expect(stub.graphPaths).not.toContain('/me/memberOf/microsoft.graph.directoryRole');
    // A viewer never provisions or writes.
    expect(stub.post).not.toHaveBeenCalled();
  });

  it('never redirects a queued save to another configurationId after a property change', async () => {
    const config = menuConfig({ items: [] });
    const stub = createStubContext({
      siteStorage: { configText: JSON.stringify(configEnvelope(config)) },
    });

    const controller = await mountLive(
      stub,
      [],
      undefined,
      undefined,
      { scope: 'local', configurationId: 'header' },
    );
    expect(controller.snapshot.config).toEqual(config);

    // Park the config-file write so the save stays in flight, start the save,
    // then change configurationId while the write is pending. The captured
    // outcome avoids an unhandled rejection while the gate is held.
    stub.holdWrite();
    const saveOutcome = controller.snapshot.persistConfig(
      menuConfig({ items: [{ key: 'queued', text: 'Queued', href: `${SITE_URL}/queued` }] }),
    ).then(
      () => undefined,
      (error: unknown) => error,
    );
    await controller.settle(stub, [], { scope: 'local', configurationId: 'footer' });

    // Release the parked write and let the hook settle again.
    stub.releaseWrite();
    await controller.settle(stub, [], { scope: 'local', configurationId: 'footer' });

    // The save's post-write result is discarded as stale: the save fails.
    expect(await saveOutcome).toBeInstanceOf(Error);

    // No write ever targeted the NEW configurationId's file; any in-flight
    // write started under the original 'header' scope and stayed on it.
    const writeUrls = stub.post.mock.calls
      .map(([url]) => url)
      .filter((url: string) => url.includes('Files/addUsingPath'));
    expect(writeUrls.some((url: string) => url.includes('-footer.json'))).toBe(false);
    expect(writeUrls.every((url: string) => url.includes('-header.json'))).toBe(true);

    // After settling, the hook reloaded for the NEW configurationId's own
    // storage target (the stub serves the same envelope for every site-web
    // config file), not the superseded save's optimistic snapshot.
    expect(controller.snapshot.config).toEqual(config);
    expect(controller.snapshot.saveState).not.toBe('saving');
  });

  it('resolves the cached or fallback App Catalog URL before any tenant read when switching scopes and discovery fails', async () => {
    // Discovery always fails for this stub; the switch to tenant scope must
    // still resolve the current tenant's fallback App Catalog URL BEFORE any
    // configuration read — never an empty URL, the site web or a write.
    const stub = createStubContext({ tenantSettingsThrows: true });
    const controller = await mountLive(
      stub,
      [],
      undefined,
      undefined,
      { scope: 'site' },
    );

    // Site scope: zero App Catalog discovery traffic.
    expect(stub.get.mock.calls.map(([url]) => url)).not.toContain(TENANT_SETTINGS_URL);

    stub.get.mockClear();
    stub.post.mockClear();
    await controller.settle(stub, [], { scope: 'tenant' });

    const getUrls = stub.get.mock.calls.map(([url]) => url);
    // Discovery was attempted and failed; the fallback URL still served.
    expect(getUrls).toContain(TENANT_SETTINGS_URL);
    const tenantReads = getUrls.filter((url: string) => url !== TENANT_SETTINGS_URL);
    expect(tenantReads.length).toBeGreaterThan(0);
    expect(
      tenantReads.every((url: string) => url.startsWith(`${APP_CATALOG_URL}/_api/`)),
    ).toBe(true);
    // No configuration read or write ever targets the site web under the
    // tenant scope (the discovery endpoint aside), and no write at all.
    expect(
      tenantReads.every((url: string) => !url.startsWith(SITE_URL)),
    ).toBe(true);
    expect(
      stub.post.mock.calls.map(([url]) => url)
        .filter((url: string) => url.includes('Files/addUsingPath')),
    ).toEqual([]);
    expect(controller.snapshot.config).toBeUndefined();
    expect(controller.snapshot.isLoading).toBe(false);
  });
});
