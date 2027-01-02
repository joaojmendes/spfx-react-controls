// @vitest-environment happy-dom

// Deterministic component tests for the SM2B copy-first port of the source
// SharePointMegaMenu (sharepoint-mega-menu@95de470e). The source repository
// shipped no tests for this component, so this suite is new: it pins the
// audience no-flash filtering, the management-settings authorization gating
// (including revocation while mounted), the safe-navigation and modified-click
// behavior, and the lazy branch resolution on keyboard focus. It reuses the
// SM2A bounded settleGate pattern — no arbitrary delays, no increased
// timeouts, and every gate is released in a guaranteed cleanup path.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { webLightTheme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Test-only module warm-up: the component lazy-loads the settings drawer.
// Importing the module here forces vitest to transform its dependency graph
// up-front so the lazy import inside the bounded settle loop resolves from
// the module cache instead of competing with on-demand transforms. This is a
// determinism measure for the test run only; production code is untouched.
import './SiteMegaMenuSettingsPanel';
import { SiteMegaMenuPresentation } from './SiteMegaMenuPresentation';
import type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
const AUDIENCE_GROUP_ID = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

const membership = (
  status: IWorkspaceMenuAudienceMembership['status'],
  groupIds: readonly string[] = [],
): IWorkspaceMenuAudienceMembership => ({ status, groupIds });

const targetedConfig = (overrides: Partial<IWorkspaceMenuConfig> = {}): IWorkspaceMenuConfig => ({
  items: [
    { key: 'public', text: 'Public site', href: '#public' },
    {
      key: 'targeted',
      text: 'Leadership site',
      href: '#leadership',
      audience: { group: { id: AUDIENCE_GROUP_ID, displayName: 'Leadership' } },
    },
  ],
  ...overrides,
});

interface IProbeResponse {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

let stubCounter = 0;

interface IStubContext {
  context: BaseComponentContext;
  get: ReturnType<typeof vi.fn>;
  getUrls: string[];
}

const createStubContext = (): IStubContext => {
  stubCounter += 1;
  const loginName = `user${stubCounter}@contoso.com`;
  const getUrls: string[] = [];
  const get = vi.fn(async (url: string): Promise<IProbeResponse> => {
    getUrls.push(url);
    // Default: full read permissions so any lazy probe resolves allowed.
    return {
      ok: true,
      status: 200,
      json: async () => ({ EffectiveBasePermissions: { Low: 0x00ffffff } }),
    };
  });

  const context = {
    pageContext: {
      web: { id: 21, absoluteUrl: SITE_URL, title: 'Project', logoUrl: undefined },
      user: { loginName },
      legacyPageContext: { aadTenantId: `tenant-${stubCounter}` },
    },
    spHttpClient: { get },
  } as unknown as BaseComponentContext;

  return { context, get, getUrls };
};

interface IHarnessState {
  canManageMenu: boolean;
  audienceMembership: IWorkspaceMenuAudienceMembership;
  config: IWorkspaceMenuConfig;
  context: BaseComponentContext | undefined;
  showUser?: boolean;
}

let root: Root | undefined;
let container: HTMLElement | undefined;
let latestState: IHarnessState | undefined;

const Harness: React.FC = () => {
  const state = latestState!;
  return (
    <SiteMegaMenuPresentation
      currentHref={`${SITE_URL}/SitePages/home.aspx`}
      title="Project"
      config={state.config}
      audienceMembership={state.audienceMembership}
      canManageMenu={state.canManageMenu}
      spfxContext={state.context}
      theme={webLightTheme}
      showUser={state.showUser}
    />
  );
};

const renderMenu = (state: IHarnessState): void => {
  latestState = state;
  root = createRoot(container!);
  React.act(() => {
    root!.render(<Harness />);
  });
};

const rerenderMenu = (patch: Partial<IHarnessState>): void => {
  latestState = { ...latestState!, ...patch };
  React.act(() => {
    root!.render(<Harness />);
  });
};

// SM2A deterministic-harness pattern: bounded act() rounds that stop as soon
// as `settled` holds; it never blocks on an unresolved promise.
const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      // Yield a macrotask turn as well: React.lazy module imports only
      // resolve after the microtask queue drains. Still bounded and purely
      // condition-driven — no fixed delays.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
};

const findNav = (): HTMLElement | null =>
  container!.querySelector('[role="navigation"][aria-label="Workspace navigation"]');

// Default actions render icon-only (no text), so match aria-label OR text.
const findTriggerButton = (label: string): HTMLButtonElement | undefined =>
  Array.from(container!.querySelectorAll('button'))
    .find((button) => button.textContent?.includes(label)
      || button.getAttribute('aria-label') === label);

const clickButton = async (button: HTMLButtonElement | undefined): Promise<void> => {
  expect(button, 'trigger button').toBeDefined();
  await React.act(async () => {
    button!.click();
  });
};

const dispatchModifiedClick = async (button: HTMLButtonElement): Promise<void> => {
  await React.act(async () => {
    button.dispatchEvent(new window.MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 0,
      metaKey: true,
    }));
  });
};

const focusButton = async (button: HTMLButtonElement): Promise<void> => {
  await React.act(async () => {
    // React maps onFocus to the bubbling focusin event.
    button.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true }));
  });
};

let locationStub: { href: string };
const originalLocation = window.location;

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  window.localStorage.clear();
  window.sessionStorage.clear();
  // The component navigates through window.location.href; stub it so the
  // assertions never depend on happy-dom navigation semantics.
  locationStub = { href: originalLocation.href };
  Object.defineProperty(window, 'location', {
    configurable: true,
    writable: true,
    value: locationStub,
  });
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  latestState = undefined;
  container?.remove();
  container = undefined;
  document.body.replaceChildren();
  Object.defineProperty(window, 'location', {
    configurable: true,
    writable: true,
    value: originalLocation,
  });
  vi.restoreAllMocks();
});

describe('SiteMegaMenuPresentation — audience filtering and authorization', () => {
  it('never shows audience-targeted items while membership is resolving and filters them when not a member', async () => {
    const stub = createStubContext();
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('resolving'),
      config: targetedConfig(),
      context: stub.context,
    });
    await settleGate(() => !!findNav());

    expect(findNav()?.textContent).toContain('Public site');
    // No unauthorized content flash while the membership request is pending.
    expect(findNav()?.textContent).not.toContain('Leadership site');

    rerenderMenu({ audienceMembership: membership('resolved', [AUDIENCE_GROUP_ID]) });
    await settleGate(() => findNav()?.textContent?.includes('Leadership site') === true);
    expect(findNav()?.textContent).toContain('Leadership site');

    // Revoked membership while mounted removes the item again.
    rerenderMenu({ audienceMembership: membership('resolved', []) });
    await settleGate(() => findNav()?.textContent?.includes('Leadership site') === false);
    expect(findNav()?.textContent).not.toContain('Leadership site');
  });

  it('exposes the settings action only to managers and closes the drawer when management is revoked while mounted', async () => {
    const stub = createStubContext();
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: targetedConfig(),
      context: stub.context,
    });
    await settleGate(() => !!findNav());

    expect(findTriggerButton('Settings')).toBeUndefined();
    expect(document.body.textContent).not.toContain('Mega Menu properties');

    rerenderMenu({ canManageMenu: true });
    await settleGate(() => !!findTriggerButton('Settings'));

    await clickButton(findTriggerButton('Settings'));
    // The settings drawer is lazy-loaded; settle until it mounts.
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === true);
    expect(document.body.textContent).toContain('Mega Menu properties');

    // Revoking the management capability while the drawer is open must close it.
    rerenderMenu({ canManageMenu: false });
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === false);
    expect(document.body.textContent).not.toContain('Mega Menu properties');
  });
});

describe('SiteMegaMenuPresentation — navigation behavior', () => {
  it('navigates through window.location on a plain click and opens a new tab on a modified click', async () => {
    const stub = createStubContext();
    const href = `${SITE_URL}/SiteAssets/SitePages/reports.aspx`;
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: { items: [{ key: 'reports', text: 'Reports', href }] },
      context: stub.context,
    });
    await settleGate(() => !!findTriggerButton('Reports'));

    await clickButton(findTriggerButton('Reports'));
    expect(locationStub.href).toBe(href);

    locationStub.href = '';
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    await dispatchModifiedClick(findTriggerButton('Reports')!);
    expect(openSpy).toHaveBeenCalledWith(href, '_blank', 'noopener,noreferrer');
    expect(locationStub.href).toBe('');
  });

  it('refuses unsafe javascript: hrefs and never navigates', async () => {
    const stub = createStubContext();
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: { items: [{ key: 'evil', text: 'Evil', href: 'javascript:alert(1)' }] },
      context: stub.context,
    });
    await settleGate(() => !!findTriggerButton('Evil'));

    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    await clickButton(findTriggerButton('Evil'));
    await dispatchModifiedClick(findTriggerButton('Evil')!);

    expect(locationStub.href).toBe(originalLocation.href);
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('resolves branch resource access lazily when a trigger is hovered', async () => {
    const stub = createStubContext();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: {
        items: [{
          key: 'tasks',
          text: 'Tasks',
          href: `${SITE_URL}/Lists/Tasks`,
          items: [{ key: 'all-items', text: 'All Items', href: childHref }],
        }],
      },
      context: stub.context,
    });
    await settleGate(() => !!findNav());
    const urlsBeforeHover = stub.getUrls.length;
    expect(urlsBeforeHover).toBe(1);

    await React.act(async () => {
      // React synthesizes onMouseEnter from the bubbling mouseover event.
      findTriggerButton('Tasks')!.dispatchEvent(
        new window.MouseEvent('mouseover', { bubbles: true }),
      );
    });
    await settleGate(() => stub.getUrls.length > urlsBeforeHover);
    // The branch child was probed on hover; no navigation happened.
    expect(stub.getUrls.length).toBe(urlsBeforeHover + 1);
    expect(locationStub.href).toBe(originalLocation.href);
  });

  it('does not reopen the settings drawer when management is restored after revocation', async () => {
    const stub = createStubContext();
    renderMenu({
      canManageMenu: true,
      audienceMembership: membership('not-required'),
      config: targetedConfig(),
      context: stub.context,
    });
    await settleGate(() => !!findNav());

    await clickButton(findTriggerButton('Settings'));
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === true);
    expect(document.body.textContent).toContain('Mega Menu properties');

    // Revocation closes the drawer...
    rerenderMenu({ canManageMenu: false });
    await settleGate(() => document.body.textContent?.includes('Mega Menu properties') === false);

    // ...and restoring the capability must NOT silently reopen it: reopening
    // is an explicit user action only.
    rerenderMenu({ canManageMenu: true });
    await settleGate(() => !!findTriggerButton('Settings'));
    await settleGate(() => false);
    expect(document.body.textContent).not.toContain('Mega Menu properties');
  });

  it('resolves branch resource access lazily when a trigger receives keyboard focus', async () => {
    const stub = createStubContext();
    const childHref = `${SITE_URL}/Lists/Tasks/AllItems.aspx`;
    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: {
        items: [{
          key: 'tasks',
          text: 'Tasks',
          href: `${SITE_URL}/Lists/Tasks`,
          items: [{ key: 'all-items', text: 'All Items', href: childHref }],
        }],
      },
      context: stub.context,
    });
    await settleGate(() => !!findNav());
    // Only the top-level item probed so far.
    const urlsBeforeFocus = stub.getUrls.length;
    expect(urlsBeforeFocus).toBe(1);

    await focusButton(findTriggerButton('Tasks')!);
    await settleGate(() => stub.getUrls.length > urlsBeforeFocus);
    // The branch child was probed on focus; no navigation happened.
    expect(stub.getUrls.length).toBe(urlsBeforeFocus + 1);
    expect(locationStub.href).toBe(originalLocation.href);
  });
});

describe('SiteMegaMenuPresentation — signed-in user', () => {
  it('shows the account button only when showUser is enabled', () => {
    const findAccountButton = (): Element | null =>
      container!.querySelector('button[aria-label^="Account: "]');

    renderMenu({
      canManageMenu: false,
      audienceMembership: membership('not-required'),
      config: targetedConfig(),
      context: createStubContext().context,
    });
    expect(findAccountButton()).toBeNull();

    rerenderMenu({ showUser: true });
    expect(findAccountButton()).not.toBeNull();
  });
});
