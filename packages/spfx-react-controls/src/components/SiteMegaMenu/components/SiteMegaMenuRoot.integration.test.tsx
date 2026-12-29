// @vitest-environment happy-dom

// Deterministic integration tests for the SM2B copy-first port of the source
// SharePointMegaMenuRoot (sharepoint-mega-menu@95de470e), exercising the real
// root, the SM2A configuration service, the SM2B runtime hooks and the real
// MegaMenu/Breadcrumb/Actions components against mocked SharePoint REST and
// Microsoft Graph clients. It pins the loading skeleton, the empty/error
// configuration states, the catalog-driven rendering, the audience no-flash
// guarantee, the resource-access filtering, and the no-duplicate-request
// behavior on stable-context rerenders and theme changes. No live tenant
// access; no arbitrary delays; every gate is released in a guaranteed
// cleanup path.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { webDarkTheme, webLightTheme } from '@fluentui/react-components';
import type { Theme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Test-only module warm-up (accepted SM2B pattern, identical to
// SiteMegaMenu.test.tsx): forces vitest to transform the lazy settings-panel
// dependency graph up-front so the bounded settle loop never competes with
// on-demand transforms. The lazy-loading contract itself is verified
// separately in SiteMegaMenuSettingsPanel.lazy.test.tsx.
import './SiteMegaMenuSettingsPanel';
import { SiteMegaMenuRoot } from './SiteMegaMenuRoot';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
// The fallback catalog derives from the site origin, so discovery resolving
// to the same URL is a state no-op and the load runs exactly once.
const APP_CATALOG_URL = 'https://contoso.sharepoint.com/sites/appcatalog';
const LIBRARY_SERVER_PATH = '/sites/appcatalog/SharePoint Mega Menu';
const CONFIG_FILE_PATH = `${LIBRARY_SERVER_PATH}/sharePointMegaMenu.json`;
const TENANT_SETTINGS_URL = `${SITE_URL}/_api/SP_TenantSettings_Current`;
const LIBRARY_ENDPOINT =
  `${APP_CATALOG_URL}/_api/web/lists/GetByTitle('SharePoint Mega Menu')` +
  '?$select=Id,Hidden,RootFolder/ServerRelativeUrl&$expand=RootFolder';
const CONFIG_ENDPOINT =
  `${APP_CATALOG_URL}/_api/web/GetFileByServerRelativePath(decodedUrl='${CONFIG_FILE_PATH}')/$value`;
const GLOBAL_ADMIN_TEMPLATE_ID = '62e90394-69f5-4237-9190-012177145e10';
const AUDIENCE_GROUP_ID = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

const SKELETON_LABEL = 'Loading the menu';

let stubCounter = 0;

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

// SM2A hardening: a re-armable gate. It starts open; hold() parks every
// subsequent awaiter until release() resolves the armed promise.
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

interface IRootStubOptions {
  /** Config-file GET behavior; defaults to a 404 (empty catalog). */
  configBehavior?: 'not-found' | 'server-error' | ((config: IWorkspaceMenuConfig) => IStubResponse);
  menuConfig?: IWorkspaceMenuConfig;
  /** SM2B: explicit login name so a second stub can share the user identity
   * (and therefore the user-scoped caches) while changing the context. */
  loginName?: string;
  /** Tenant-administrators token claim; false yields a non-admin user. */
  isTenantAdmin?: boolean;
  /** checkMemberGroups result; used when the config declares audiences. */
  memberGroups?: string[];
  /** Probe response selector for resource-access URLs. */
  probeBehavior?: (url: string) => IStubResponse;
  /** POST behavior for save tests; defaults to failing like an unwired client. */
  postBehavior?: (url: string, body: string) => IStubResponse;
  /** pageContext.list/listItem for breadcrumb entry coverage. */
  listContext?: {
    list: { id: number; title: string; serverRelativeUrl: string };
    listItem: { id: number };
  };
}

interface IPostRecord {
  url: string;
  body: string;
}

interface IRootStub {
  context: BaseComponentContext;
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  getUrls: string[];
  postRecords: IPostRecord[];
  configGate: IStubGate;
  graphGate: IStubGate;
  holdConfig: () => void;
  releaseConfig: () => void;
  holdGraph: () => void;
  releaseGraph: () => void;
}

const createStubContext = (options: IRootStubOptions = {}): IRootStub => {
  const {
    configBehavior = 'not-found',
    menuConfig,
    loginName: explicitLoginName,
    isTenantAdmin = false,
    memberGroups = [],
    probeBehavior = () => jsonResponse(200, {
      EffectiveBasePermissions: { Low: 0x00ffffff },
    }),
    postBehavior,
    listContext,
  } = options;

  stubCounter += 1;
  const loginName = explicitLoginName ?? `user${stubCounter}@contoso.com`;
  const tenantId = `tenant-${stubCounter}`;

  const getUrls: string[] = [];
  const configGate = createStubGate();
  const graphGate = createStubGate();

  const get = vi.fn(async (url: string): Promise<IStubResponse> => {
    getUrls.push(url);

    if (url === TENANT_SETTINGS_URL) {
      return jsonResponse(200, { CorporateCatalogUrl: APP_CATALOG_URL });
    }

    if (url === LIBRARY_ENDPOINT) {
      return jsonResponse(200, {
        Id: 'library-guid',
        Hidden: true,
        RootFolder: { ServerRelativeUrl: LIBRARY_SERVER_PATH },
      });
    }

    if (url === CONFIG_ENDPOINT) {
      // The gate parks every config read so tests can observe the pending
      // window deterministically.
      await configGate.promise;
      if (typeof configBehavior === 'function') return configBehavior(menuConfig!);
      if (configBehavior === 'server-error') return jsonResponse(500, { error: 'boom' });
      return jsonResponse(404, { error: 'not found' });
    }

    if (url.startsWith(`${SITE_URL}/_api/web/lists(guid'`) && url.includes('/items(')) {
      // Breadcrumb list-item title probe: not found keeps the URL fallback.
      return jsonResponse(404, { error: 'not found' });
    }

    if (url.startsWith(`${SITE_URL}/_api/`)) {
      return probeBehavior(url);
    }

    throw new Error(`Unexpected SharePoint GET: ${url}`);
  });

  const postRecords: IPostRecord[] = [];
  const post = vi.fn(async (url: string, _config: unknown, requestOptions?: { body?: string }): Promise<IStubResponse> => {
    getUrls.push(`POST ${url}`);
    if (postBehavior) {
      const body = requestOptions?.body ?? '';
      postRecords.push({ url, body });
      return postBehavior(url, body);
    }
    throw new Error(`Unexpected SharePoint POST: ${url}`);
  });

  const getClient = vi.fn(async () => ({
    api: (path: string): {
      post: (body: { groupIds: string[] }) => Promise<unknown>;
      select: (properties: string) => { get: () => Promise<unknown> };
    } => {
      if (path === '/me/checkMemberGroups') {
        return {
          post: async (body: { groupIds: string[] }) => {
            await graphGate.promise;
            return { value: body.groupIds.filter((id) => memberGroups.includes(id)) };
          },
          select: () => ({ get: async () => ({ value: [] }) }),
        };
      }
      return {
        post: async () => {
          await graphGate.promise;
          return { value: [] };
        },
        select: () => ({
          get: async () => {
            await graphGate.promise;
            return { value: [] };
          },
        }),
      };
    },
  }));

  const wids = isTenantAdmin ? [GLOBAL_ADMIN_TEMPLATE_ID] : [];
  const context = {
    pageContext: {
      site: { absoluteUrl: SITE_URL },
      web: {
        id: 21,
        absoluteUrl: SITE_URL,
        title: 'Project',
        logoUrl: undefined,
      },
      user: { loginName },
      legacyPageContext: { aadTenantId: tenantId },
      ...(listContext?.list ? { list: listContext.list } : {}),
      ...(listContext?.listItem ? { listItem: listContext.listItem } : {}),
    },
    spHttpClient: { get, post },
    msGraphClientFactory: { getClient },
    aadTokenProviderFactory: {
      getTokenProvider: vi.fn(async () => ({
        getToken: vi.fn(async () => `header.${window.btoa(JSON.stringify({ wids }))}.signature`),
      })),
    },
  } as unknown as BaseComponentContext;

  return {
    context,
    get,
    post,
    getUrls,
    postRecords,
    configGate,
    graphGate,
    holdConfig: configGate.hold,
    releaseConfig: configGate.release,
    holdGraph: graphGate.hold,
    releaseGraph: graphGate.release,
  };
};

interface IHarnessProps {
  stub: IRootStub;
  theme: Theme;
  currentHref: string;
}

let root: Root | undefined;
let container: HTMLElement | undefined;
let latestProps: IHarnessProps | undefined;

// SM2B: records the committed menu DOM of EVERY render through a
// useLayoutEffect probe, so identity-transition tests can prove that no
// previous-context configuration, audience membership or authorization state
// appears in any committed render — including the very first one.
interface ICommittedMenuRender {
  navText: string | null;
  hasSettings: boolean;
}

const committedMenuRenders: ICommittedMenuRender[] = [];

const LayoutEffectMenuProbe: React.FC = () => {
  React.useLayoutEffect(() => {
    const nav = document.querySelector('[role="navigation"][aria-label="Workspace navigation"]');
    committedMenuRenders.push({
      navText: nav?.textContent ?? null,
      hasSettings: document.querySelector('button[aria-label="Settings"]') !== null,
    });
  });
  return null;
};

const renderSiteMegaMenuRoot = (props: IHarnessProps): React.ReactElement => (
  <>
    <SiteMegaMenuRoot
      context={props.stub.context}
      currentHref={props.currentHref}
      title="Project"
      theme={props.theme}
    />
    <LayoutEffectMenuProbe />
  </>
);

const renderRoot = (props: IHarnessProps): void => {
  latestProps = props;
  root = createRoot(container!);
  React.act(() => {
    root!.render(renderSiteMegaMenuRoot(props));
  });
};

const rerenderRoot = (patch: Partial<IHarnessProps>): void => {
  latestProps = { ...latestProps!, ...patch };
  React.act(() => {
    root!.render(renderSiteMegaMenuRoot(latestProps!));
  });
};

// SM2A deterministic-harness pattern: bounded act() rounds that stop as soon
// as `settled` holds; it never blocks on an unresolved gate.
const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
};

const unmount = async (): Promise<void> => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
};

const findSkeleton = (): Element | null =>
  document.querySelector(`[aria-label="${SKELETON_LABEL}"]`);

const findMenuNav = (): HTMLElement | null =>
  container?.querySelector('[role="navigation"][aria-label="Workspace navigation"]') ?? null;

const findBreadcrumbNav = (): HTMLElement | null =>
  container?.querySelector('[role="navigation"][aria-label="Breadcrumb"]') ?? null;

const configEnvelopeText = (config: IWorkspaceMenuConfig): string => JSON.stringify({
  schemaVersion: 1,
  workspaceMenuConfig: config,
  updatedAt: '2026-12-28T10:00:00.000Z',
  updatedBy: 'admin@contoso.com',
});

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  committedMenuRenders.length = 0;
  window.localStorage.clear();
  window.sessionStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  await unmount();
  container?.remove();
  container = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('SiteMegaMenuRoot — lifecycle and configuration states', () => {
  it('shows the skeleton while the configuration is pending and the menu once ready', async () => {
    const stub = createStubContext({
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: { items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }] },
    });
    stub.holdConfig();

    try {
      renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
      await settleGate(() => stub.getUrls.includes(CONFIG_ENDPOINT));

      // The pending window is explicitly established: config read parked.
      expect(findSkeleton()).not.toBeNull();
      expect(findMenuNav()).toBeNull();

      stub.releaseConfig();
      await settleGate(() => findMenuNav()?.textContent?.includes('Reports') === true);
      expect(findMenuNav()?.textContent).toContain('Reports');
      expect(findSkeleton()).toBeNull();
    } finally {
      // Guaranteed cleanup: the gate must never stay armed.
      stub.releaseConfig();
    }
  });

  it('falls back to the default menu when the catalog has no configuration file', async () => {
    const stub = createStubContext();

    renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav() !== null);

    // Empty catalog state: the skeleton is gone and the default menu renders.
    expect(findSkeleton()).toBeNull();
    expect(findMenuNav()).not.toBeNull();
    expect(stub.getUrls).toContain(CONFIG_ENDPOINT);
  });

  it('recovers from a failing configuration load without leaving the skeleton', async () => {
    const stub = createStubContext({ configBehavior: 'server-error' });

    renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav() !== null);

    expect(findSkeleton()).toBeNull();
    expect(findMenuNav()).not.toBeNull();
    expect(console.error).toHaveBeenCalled();
  });

  it('renders breadcrumb entries from the page context on a deep list page', async () => {
    const stub = createStubContext({
      listContext: {
        list: { id: 910001, title: 'Tasks', serverRelativeUrl: '/sites/project/Lists/Tasks' },
        listItem: { id: 910002 },
      },
    });

    renderRoot({
      stub,
      theme: webLightTheme,
      currentHref: `${SITE_URL}/Lists/Tasks/910002_.aspx`,
    });
    await settleGate(() => findBreadcrumbNav() !== null);

    const breadcrumb = findBreadcrumbNav();
    expect(breadcrumb?.textContent).toContain('Tasks');
    expect(breadcrumb?.textContent).toContain('Home');
  });
});

describe('SiteMegaMenuRoot — authorization and filtering', () => {
  it('never shows audience-targeted items while Graph membership is pending', async () => {
    const stub = createStubContext({
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      // The user IS a member of the audience group; the graph gate only
      // controls WHEN the membership answer arrives.
      memberGroups: [AUDIENCE_GROUP_ID],
      menuConfig: {
        items: [
          { key: 'public', text: 'Public site', href: `${SITE_URL}/Public` },
          {
            key: 'leadership',
            text: 'Leadership site',
            href: `${SITE_URL}/Leadership`,
            audience: { group: { id: AUDIENCE_GROUP_ID, displayName: 'Leadership' } },
          },
        ],
      },
    });
    stub.holdGraph();

    try {
      renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
      await settleGate(() => findMenuNav()?.textContent?.includes('Public site') === true);

      // Explicit pending window: membership request parked, target hidden.
      expect(findMenuNav()?.textContent).toContain('Public site');
      expect(findMenuNav()?.textContent).not.toContain('Leadership site');

      stub.releaseGraph();
      await settleGate(() => findMenuNav()?.textContent?.includes('Leadership site') === true);
      expect(findMenuNav()?.textContent).toContain('Leadership site');
    } finally {
      stub.releaseGraph();
    }
  });

  it('hides top-level items whose resource probe is denied and keeps allowed ones', async () => {
    const stub = createStubContext({
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: {
        items: [
          { key: 'open', text: 'Open library', href: SITE_URL },
          { key: 'secret', text: 'Secret library', href: `${SITE_URL}/Lists/Secret` },
        ],
      },
      probeBehavior: (url) => (url.includes('GetListUsingPath')
        ? jsonResponse(403, { error: 'denied' })
        : jsonResponse(200, { EffectiveBasePermissions: { Low: 0x00ffffff } })),
    });

    renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav()?.textContent?.includes('Open library') === true);
    // Let the denied probe settle before asserting absence.
    await settleGate(() => stub.getUrls.some((url) => url.includes('GetListUsingPath')));
    await settleGate(() => false);

    expect(findMenuNav()?.textContent).toContain('Open library');
    expect(findMenuNav()?.textContent).not.toContain('Secret library');
  });

  it('never renders previous-context configuration, audience membership or authorization state after an identity transition', async () => {
    // Identity A: a tenant administrator who IS an audience member. Every
    // menu link (including a resource-free anchor canary and an
    // audience-targeted link) is authorized and visible.
    const stubA = createStubContext({
      isTenantAdmin: true,
      memberGroups: [AUDIENCE_GROUP_ID],
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: {
        items: [
          { key: 'public', text: 'Public site', href: `${SITE_URL}/Public` },
          { key: 'docs', text: 'Docs anchor', href: '#docs-section' },
          {
            key: 'leadership',
            text: 'Leadership site',
            href: `${SITE_URL}/Leadership`,
            audience: { group: { id: AUDIENCE_GROUP_ID, displayName: 'Leadership' } },
          },
        ],
      },
    });

    renderRoot({ stub: stubA, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav()?.textContent?.includes('Leadership site') === true);

    // Explicit pre-transition window: everything is authorized and visible.
    expect(findMenuNav()?.textContent).toContain('Public site');
    expect(findMenuNav()?.textContent).toContain('Docs anchor');
    expect(findMenuNav()?.textContent).toContain('Leadership site');
    expect(
      Array.from(container!.querySelectorAll('button'))
        .some((button) => button.getAttribute('aria-label') === 'Settings'),
    ).toBe(true);

    // Identity B: a different user (different login name, different tenant),
    // NOT an administrator and NOT an audience member. Its configuration read
    // is parked so the transition window stays deterministic.
    const stubB = createStubContext({
      isTenantAdmin: false,
      memberGroups: [],
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: { items: [{ key: 'other', text: 'Other team site', href: `${SITE_URL}/Other` }] },
    });
    stubB.holdConfig();

    try {
      committedMenuRenders.length = 0;
      rerenderRoot({ stub: stubB, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });

      // The FIRST committed render after the transition (and every committed
      // render while the new context's configuration is pending) must not
      // expose ANY previous-context link, audience-targeted item or
      // administrator action.
      expect(committedMenuRenders.length).toBeGreaterThan(0);
      for (const render of committedMenuRenders) {
        expect(render.navText).not.toContain('Public site');
        expect(render.navText).not.toContain('Docs anchor');
        expect(render.navText).not.toContain('Leadership site');
        expect(render.navText).not.toContain('Leadership');
        expect(render.hasSettings).toBe(false);
      }

      // The new context eventually renders its OWN configuration only.
      stubB.releaseConfig();
      await settleGate(() => findMenuNav()?.textContent?.includes('Other team site') === true);
      expect(findMenuNav()?.textContent).toContain('Other team site');

      for (const render of committedMenuRenders) {
        expect(render.navText).not.toContain('Public site');
        expect(render.navText).not.toContain('Docs anchor');
        expect(render.navText).not.toContain('Leadership');
        expect(render.hasSettings).toBe(false);
      }
    } finally {
      stubB.releaseConfig();
    }
  });

  it('exposes management actions only to tenant administrators', async () => {
    const adminStub = createStubContext({ isTenantAdmin: true });
    renderRoot({ stub: adminStub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav() !== null);
    const adminSettings = Array.from(container!.querySelectorAll('button'))
      .some((button) => button.getAttribute('aria-label') === 'Settings');
    expect(adminSettings).toBe(true);

    await unmount();
    window.localStorage.clear();
    window.sessionStorage.clear();

    const userStub = createStubContext({ isTenantAdmin: false });
    renderRoot({ stub: userStub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav() !== null);
    await settleGate(() => false);
    const userSettings = Array.from(container!.querySelectorAll('button'))
      .some((button) => button.getAttribute('aria-label') === 'Settings');
    expect(userSettings).toBe(false);
  });
});

describe('SiteMegaMenuRoot — request economy', () => {
  it('rerendering with a stable context issues no duplicate requests', async () => {
    const stub = createStubContext({
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: { items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }] },
    });

    const currentHref = `${SITE_URL}/SitePages/home.aspx`;
    renderRoot({ stub, theme: webLightTheme, currentHref });
    await settleGate(() => findMenuNav()?.textContent?.includes('Reports') === true);
    const requestCount = stub.getUrls.length;

    rerenderRoot({ stub, theme: webLightTheme, currentHref });
    rerenderRoot({ stub, theme: webLightTheme, currentHref });
    await settleGate(() => false);

    expect(stub.getUrls).toHaveLength(requestCount);
  });

  it('a theme change triggers no additional authorization or configuration requests', async () => {
    const stub = createStubContext({
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig: { items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }] },
    });

    const currentHref = `${SITE_URL}/SitePages/home.aspx`;
    renderRoot({ stub, theme: webLightTheme, currentHref });
    await settleGate(() => findMenuNav()?.textContent?.includes('Reports') === true);
    const requestCount = stub.getUrls.length;

    rerenderRoot({ stub, theme: webDarkTheme, currentHref });
    await settleGate(() => findMenuNav() !== null);
    await settleGate(() => false);

    expect(stub.getUrls).toHaveLength(requestCount);
  });
});
describe('SiteMegaMenuRoot — settings management through the real service', () => {
  it('persists a settings-panel save through the real configuration service write path', async () => {
    const menuConfig: IWorkspaceMenuConfig = {
      items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }],
    };
    const stub = createStubContext({
      isTenantAdmin: true,
      configBehavior: (config) => textResponse(200, configEnvelopeText(config)),
      menuConfig,
      postBehavior: (url) => {
        expect(url).toContain('Files/addUsingPath');
        return jsonResponse(200, { name: 'sharePointMegaMenu.json' });
      },
    });

    renderRoot({ stub, theme: webLightTheme, currentHref: `${SITE_URL}/SitePages/home.aspx` });
    await settleGate(() => findMenuNav()?.textContent?.includes('Reports') === true);

    // Open the management drawer as a tenant administrator.
    const settingsButton = Array.from(container!.querySelectorAll('button'))
      .find((button) => button.getAttribute('aria-label') === 'Settings');
    expect(settingsButton, 'settings action').toBeDefined();
    await React.act(async () => {
      settingsButton!.click();
    });
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === true);

    // Save through the real settings panel -> real persistConfig -> real
    // SharePoint write path (Files/addUsingPath on the hidden catalog library).
    const saveButton = Array.from(document.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Save menu'));
    expect(saveButton, 'save action').toBeDefined();
    await React.act(async () => {
      saveButton!.click();
    });
    await settleGate(() => stub.postRecords.length === 1);

    const [record] = stub.postRecords;
    expect(record.url).toContain(
      `GetFolderByServerRelativePath(decodedUrl='${LIBRARY_SERVER_PATH}')`,
    );
    const envelope = JSON.parse(record.body) as { schemaVersion: number; workspaceMenuConfig: IWorkspaceMenuConfig };
    expect(envelope.schemaVersion).toBe(1);
    expect(envelope.workspaceMenuConfig.items?.some((item) => item.text === 'Reports')).toBe(true);

    // The drawer dismisses after a successful save and the menu keeps rendering.
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === false);
    expect(findMenuNav()?.textContent).toContain('Reports');
  });
});
