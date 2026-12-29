// @vitest-environment happy-dom

// SM4-R: focused tests for the standalone SiteMegaMenu control (approved
// migration plan §3 contract). The control resolves every host value from the
// prop, the ambient SPFxControlsProvider or the source-customizer defaults,
// and renders an informational message when no SPFx context exists. The
// delegation path exercises the REAL root/config-service stack against mocked
// SharePoint REST and Microsoft Graph clients (same deterministic harness
// pattern as SiteMegaMenuRoot.integration.test.tsx); no live tenant access.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Test-only module warm-up (same accepted SM2B pattern as the other SiteMegaMenu
// suites): forces vitest to transform the lazy settings-panel dependency graph
// up-front so the bounded settle loop never competes with on-demand transforms.
import './SiteMegaMenuSettingsPanel';
import { SiteMegaMenu } from './SiteMegaMenu';
// Host-wiring pattern shared with the other library integration tests: the
// ambient SPFx context/theme are supplied through the same React contexts
// SPFxControlsProvider populates (the full provider consumes the ThemeProvider
// service, which the unit-test harness cannot evaluate).
import { SPFxContext } from '../../../spfx/SPFxContext';
import { SPFxThemeContext, type ISPFxThemeContextValue } from '../../../spfx/SPFxThemeContext';
import { resolveSharePointTheme } from '../../../spfx/resolveSharePointTheme';
import { en } from '../../../localization/defaults/en';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
const APP_CATALOG_URL = 'https://contoso.sharepoint.com/sites/appcatalog';
const CONFIG_ENDPOINT =
  `${APP_CATALOG_URL}/_api/web/GetFileByServerRelativePath` +
  `(decodedUrl='/sites/appcatalog/SharePoint Mega Menu/sharePointMegaMenu.json')/$value`;
const EDITORS_GROUP_A = 'editors-a';
const EDITORS_GROUP_B = 'editors-b';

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
  text: async () => JSON.stringify(payload),
  json: async () => payload,
});

const textResponse = (status: number, text: string): IStubResponse => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: 'OK',
  text: async () => text,
  json: async () => JSON.parse(text) as unknown,
});

const configEnvelopeText = (config: IWorkspaceMenuConfig): string => JSON.stringify({
  schemaVersion: 1,
  workspaceMenuConfig: config,
  updatedAt: '2026-12-28T10:00:00.000Z',
  updatedBy: 'admin@contoso.com',
});

interface IGraphCallRecord {
  path: string;
  body?: unknown;
}

let stubCounter = 0;

interface IStandaloneStub {
  context: BaseComponentContext;
  getUrls: string[];
  graphCalls: IGraphCallRecord[];
}

const createStubContext = (
  menuConfig?: IWorkspaceMenuConfig,
): IStandaloneStub => {
  stubCounter += 1;
  const loginName = `user${stubCounter}@contoso.com`;
  const tenantId = `tenant-${stubCounter}`;

  const getUrls: string[] = [];
  const graphCalls: IGraphCallRecord[] = [];

  const get = vi.fn(async (url: string): Promise<IStubResponse> => {
    getUrls.push(url);

    if (url === `${SITE_URL}/_api/SP_TenantSettings_Current`) {
      return jsonResponse(200, { CorporateCatalogUrl: APP_CATALOG_URL });
    }

    if (
      url.startsWith(
        `${APP_CATALOG_URL}/_api/web/lists/GetByTitle('SharePoint Mega Menu')`,
      )
    ) {
      return jsonResponse(200, {
        Id: 'library-guid',
        Hidden: true,
        RootFolder: { ServerRelativeUrl: '/sites/appcatalog/SharePoint Mega Menu' },
      });
    }

    if (url === CONFIG_ENDPOINT) {
      if (menuConfig) {
        return textResponse(200, configEnvelopeText(menuConfig));
      }
      return jsonResponse(404, { error: 'not found' });
    }

    if (url.startsWith(`${SITE_URL}/_api/web/lists(guid'`) && url.includes('/items(')) {
      // Breadcrumb list-item title probe: not found keeps the URL fallback.
      return jsonResponse(404, { error: 'not found' });
    }

    if (url.startsWith(`${SITE_URL}/_api/`)) {
      // Resource-access permission probes: allowed (same default as the Root
      // integration harness), so no menu entry stays stuck in 'resolving'.
      return jsonResponse(200, { EffectiveBasePermissions: { Low: 0x00ffffff } });
    }

    throw new Error(`Unexpected SharePoint GET: ${url}`);
  });

  const post = vi.fn(async (url: string): Promise<IStubResponse> => {
    getUrls.push(`POST ${url}`);
    throw new Error(`Unexpected SharePoint POST: ${url}`);
  });

  const getClient = vi.fn(async () => ({
    api: (path: string) => ({
      post: async (body: unknown): Promise<unknown> => {
        graphCalls.push({ path, body });
        return { value: [] };
      },
      select: () => ({
        get: async (): Promise<unknown> => {
          graphCalls.push({ path });
          return { value: [] };
        },
      }),
    }),
  }));

  const context = {
    instanceId: `stub-instance-${stubCounter}`,
    isDisposed: false,
    manifest: { id: `stub-manifest-${stubCounter}` },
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
    },
    spHttpClient: { get, post },
    msGraphClientFactory: { getClient },
    aadTokenProviderFactory: {
      getTokenProvider: vi.fn(async () => ({
        getToken: vi.fn(async () => 'header.eyJ9d3lwZSI6W319.signature'),
      })),
    },
  } as unknown as BaseComponentContext;

  return { context, getUrls, graphCalls };
};

let root: Root | undefined;
let container: HTMLElement | undefined;

// Bounded settle loop (same SM2A/SM2B harness pattern): stops as soon as
// `settled` holds; never blocks on an unresolved promise.
const settle = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
};

const render = (element: React.ReactElement): void => {
  root = createRoot(container!);
  React.act(() => {
    root!.render(element);
  });
};

const hostTheme: ISPFxThemeContextValue = {
  theme: resolveSharePointTheme(),
  isDarkTheme: false,
  isTeamsContext: false,
};

// Mirrors what SPFxControlsProvider injects into the ambient contexts.
const renderWithHost = (context: BaseComponentContext, element: React.ReactElement): void => {
  render(
    <SPFxContext.Provider value={context}>
      <SPFxThemeContext.Provider value={hostTheme}>
        {element}
      </SPFxThemeContext.Provider>
    </SPFxContext.Provider>,
  );
};

const setBrowserUrl = (url: string): void => {
  const happyWindow = window as Window & {
    happyDOM?: { setURL: (target: string) => void };
  };
  happyWindow.happyDOM?.setURL(url);
};

const findMenuNav = (): HTMLElement | null =>
  container?.querySelector('[role="navigation"][aria-label="Workspace navigation"]') ?? null;

const findBreadcrumbNav = (): HTMLElement | null =>
  container?.querySelector('[role="navigation"][aria-label="Breadcrumb"]') ?? null;

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  window.localStorage.clear();
  window.sessionStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  container?.remove();
  container = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('SiteMegaMenu — standalone host resolution', () => {
  it('shows the informational message when no SPFx context can be resolved', () => {
    render(<SiteMegaMenu />);

    expect(container?.textContent).toContain(
      'SiteMegaMenu is only available on the spfx-showcase-spa.',
    );
    expect(findMenuNav()).toBeNull();
    expect(container?.querySelector('[aria-label="Loading the menu"]')).toBeNull();
  });

  it('delegates to SiteMegaMenuRoot with the SPFxControlsProvider context', async () => {
    const stub = createStubContext();

    renderWithHost(stub.context, <SiteMegaMenu />);
    await settle(() => findMenuNav() !== null);

    expect(findMenuNav()).not.toBeNull();
    expect(stub.getUrls).toContain(CONFIG_ENDPOINT);
  });

  it('prefers the context prop over the provider context', async () => {
    const providerStub = createStubContext();
    const propStub = createStubContext();

    renderWithHost(providerStub.context, <SiteMegaMenu context={propStub.context} />);
    await settle(() => findMenuNav() !== null);

    expect(propStub.getUrls).toContain(CONFIG_ENDPOINT);
    expect(providerStub.getUrls).toEqual([]);
  });

  it('defaults the title to the current web title when no menu entry is selected', async () => {
    // The current page matches no menu entry, so the breadcrumb falls back
    // to the host-provided title (the stub web title 'Project').
    setBrowserUrl(`${SITE_URL}/SitePages/other.aspx`);

    const stub = createStubContext({
      items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }],
    });

    renderWithHost(stub.context, <SiteMegaMenu />);
    await settle(() => findBreadcrumbNav() !== null);

    expect(findBreadcrumbNav()?.textContent).toContain('Project');
  });

  it('defaults the current href to the browser URL', async () => {
    const reportsHref = `${SITE_URL}/Reports`;
    setBrowserUrl(reportsHref);

    const stub = createStubContext({
      items: [{ key: 'reports', text: 'Reports', href: reportsHref }],
    });

    renderWithHost(stub.context, <SiteMegaMenu />);
    await settle(() => findMenuNav()?.textContent?.includes('Reports') === true);

    // window.location.href selects the matching menu entry, which the
    // breadcrumb renders as the selected menu path.
    expect(findBreadcrumbNav()?.textContent).toContain('Reports');
  });

  it('normalizes the property-panel editors-group string like the source customizer', async () => {
    const stub = createStubContext();

    renderWithHost(
      stub.context,
      <SiteMegaMenu
        configurationEditorsGroupIds={`${EDITORS_GROUP_A}, ${EDITORS_GROUP_B};${EDITORS_GROUP_A},, `}
      />,
    );
    await settle(() => stub.graphCalls.some((call) => call.path === '/me/checkMemberGroups'));

    const membershipCall = stub.graphCalls.find(
      (call) => call.path === '/me/checkMemberGroups',
    );
    expect((membershipCall?.body as { groupIds: string[] }).groupIds).toEqual([
      EDITORS_GROUP_A,
      EDITORS_GROUP_B,
    ]);
  });

  it('renders the localized configurationId error and issues no requests for an invalid local scope', async () => {
    const stub = createStubContext();

    renderWithHost(
      stub.context,
      <SiteMegaMenu scope="local" configurationId="../evil" />,
    );
    await settle(() => false);

    expect(container?.textContent).toContain(en.siteMegaMenu.WorkspaceMenuConfigurationIdError);
    expect(container?.querySelector('[role="navigation"]')).toBeNull();
    expect(stub.getUrls).toEqual([]);
  });

  it('renders the localized configurationId error when the local scope omits it', async () => {
    const stub = createStubContext();

    renderWithHost(stub.context, <SiteMegaMenu scope="local" />);
    await settle(() => false);

    expect(container?.textContent).toContain(en.siteMegaMenu.WorkspaceMenuConfigurationIdError);
    expect(stub.getUrls).toEqual([]);
  });
});