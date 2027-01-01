// @vitest-environment happy-dom

// Deterministic lazy-loading verification for the SM2B settings panel
// boundary (review item §2). The module-level vi.mock factory replaces the
// real settings panel with an instrumented stub whose evaluation count and
// import completion are fully observable, proving:
//   1. the production file keeps the dynamic React.lazy import contract;
//   2. the settings module is NOT evaluated during initial menu rendering;
//   3. opening the settings drawer triggers the lazy module load once;
//   4. unauthorized users can never trigger the module load;
//   5. revoking the management capability while the import is pending cannot
//      expose the settings panel afterwards.
// The mock is isolated to this test file (vitest isolates the module registry
// per test file), so the real component suite is unaffected.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webLightTheme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteMegaMenuPresentation } from './SiteMegaMenuPresentation';
import type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const STUB_PANEL_MARKER = 'Stubbed settings panel content';

// Hoisted observability state shared with the vi.mock factory (which runs
// before the test imports are evaluated).
const lazyProbe = vi.hoisted(() => {
  let resolveImport: (() => void) | undefined;
  let importGate: Promise<void> | undefined;
  return {
    evaluations: 0,
    /** Parks every subsequent module import until releaseImport() runs. */
    holdImport: (): void => {
      importGate = new Promise<void>((resolve) => {
        resolveImport = resolve;
      });
    },
    releaseImport: (): void => {
      resolveImport?.();
      resolveImport = undefined;
    },
    /** The currently armed gate promise (resolved when no gate is armed). */
    get gate(): Promise<void> {
      return importGate ?? Promise.resolve();
    },
    get pending(): boolean {
      return importGate !== undefined;
    },
  };
});

vi.mock('./SiteMegaMenuSettingsPanel', async () => {
  lazyProbe.evaluations += 1;
  // Every import of the module parks here while the gate is armed, making
  // the pending lazy-import window directly observable.
  await lazyProbe.gate;
  const { createElement } = await import('react');
  return {
    SiteMegaMenuSettingsPanel: () => createElement('div', null, STUB_PANEL_MARKER),
  };
});

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';

interface IStubContext {
  context: BaseComponentContext;
}

let stubCounter = 0;

const createStubContext = (): IStubContext => {
  stubCounter += 1;
  const context = {
    pageContext: {
      web: {
        id: 21,
        absoluteUrl: SITE_URL,
        title: 'Project',
        logoUrl: undefined,
      },
      user: { loginName: `lazy-user${stubCounter}@contoso.com` },
      legacyPageContext: { aadTenantId: `lazy-tenant-${stubCounter}` },
    },
    spHttpClient: {
      get: vi.fn(async () => ({ ok: true, status: 200 })),
    },
  } as unknown as BaseComponentContext;
  return { context };
};

interface IHarnessState {
  canManageMenu: boolean;
  context: BaseComponentContext;
}

const MENU_CONFIG: IWorkspaceMenuConfig = {
  items: [{ key: 'reports', text: 'Reports', href: `${SITE_URL}/Reports` }],
};

let root: Root | undefined;
let container: HTMLElement | undefined;
let latestState: IHarnessState | undefined;

const Harness: React.FC = () => (
  <SiteMegaMenuPresentation
    currentHref={`${SITE_URL}/SitePages/home.aspx`}
    title="Project"
    config={MENU_CONFIG}
    audienceMembership={
      { status: 'not-required', groupIds: [] } as IWorkspaceMenuAudienceMembership
    }
    canManageMenu={latestState!.canManageMenu}
    spfxContext={latestState!.context}
    theme={webLightTheme}
  />
);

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

// SM2A deterministic-harness pattern: bounded act() rounds driven purely by
// conditions; a regression produces an explicit assertion failure, not a
// deadlock. The macrotask yield lets React.lazy import chains advance.
const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
};

const clickButton = async (button: HTMLButtonElement | undefined): Promise<void> => {
  expect(button, 'trigger button').toBeDefined();
  await React.act(async () => {
    button!.click();
  });
};

const findTriggerButton = (label: string): HTMLButtonElement | undefined =>
  Array.from(container!.querySelectorAll('button'))
    .find((button) => button.textContent?.includes(label)
      || button.getAttribute('aria-label') === label);

beforeEach(() => {
  // The evaluation counter is module-registry state: reset it so each test
  // observes only its own lazy-load behavior.
  lazyProbe.evaluations = 0;
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  window.localStorage.clear();
  window.sessionStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  // Guaranteed cleanup: never leave the import gate armed, so a failing
  // assertion cannot contaminate the next test through the module registry.
  lazyProbe.releaseImport();
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  latestState = undefined;
  container?.remove();
  container = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('SiteMegaMenu settings panel lazy loading', () => {
  it('keeps the production dynamic-import contract in SiteMegaMenuPresentation.tsx', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/SiteMegaMenu/components/SiteMegaMenuPresentation.tsx'),
      'utf-8',
    );
    // The settings panel must remain behind React.lazy with a dynamic import.
    expect(source).toContain('React.lazy');
    expect(source).toMatch(/await import\([\s\S]*'\.\/SiteMegaMenuSettingsPanel'/);
    // No static top-level import of the settings panel module may exist.
    expect(source).not.toMatch(/^import[\s\S]*from '\.\/SiteMegaMenuSettingsPanel';$/m);
  });

  it('does not evaluate the settings module during initial menu rendering', async () => {
    const stub = createStubContext();
    renderMenu({ canManageMenu: true, context: stub.context });
    await settleGate(() => findTriggerButton('Reports') !== undefined);

    expect(lazyProbe.evaluations).toBe(0);
    expect(document.body.textContent).not.toContain(STUB_PANEL_MARKER);
  });

  it('triggers the lazy module load when the settings drawer is opened', async () => {
    const stub = createStubContext();
    renderMenu({ canManageMenu: true, context: stub.context });
    await settleGate(() => findTriggerButton('Reports') !== undefined);
    expect(lazyProbe.evaluations).toBe(0);

    await clickButton(findTriggerButton('Settings'));
    await settleGate(() => lazyProbe.evaluations === 1);
    // The import factory ran exactly once; the stub renders once resolved.
    expect(lazyProbe.evaluations).toBe(1);
    await settleGate(() => document.body.textContent?.includes(STUB_PANEL_MARKER) === true);
    expect(document.body.textContent).toContain(STUB_PANEL_MARKER);
  });

  it('never triggers the settings module load for unauthorized users', async () => {
    const stub = createStubContext();
    renderMenu({ canManageMenu: false, context: stub.context });
    await settleGate(() => findTriggerButton('Reports') !== undefined);

    // The settings action is not exposed at all, so the load cannot fire.
    expect(findTriggerButton('Settings')).toBeUndefined();
    // Repeated settle rounds: no deferred evaluation may appear.
    await settleGate(() => false);
    expect(lazyProbe.evaluations).toBe(0);
  });

  it('cannot expose the panel when management is revoked during a pending lazy import', async () => {
    const stub = createStubContext();
    renderMenu({ canManageMenu: true, context: stub.context });
    await settleGate(() => findTriggerButton('Reports') !== undefined);

    // Arm the gate BEFORE opening the drawer: the lazy import stays pending.
    lazyProbe.holdImport();
    try {
      await clickButton(findTriggerButton('Settings'));
      await settleGate(() => lazyProbe.evaluations === 1);
      expect(lazyProbe.pending).toBe(true);

      // Revoke the management capability while the import is still pending.
      rerenderMenu({ canManageMenu: false });

      // Release the parked import; the resolution must not mount the panel.
      lazyProbe.releaseImport();
      await settleGate(() => lazyProbe.evaluations === 1 && !lazyProbe.pending);
      await settleGate(() => false);

      expect(document.body.textContent).not.toContain(STUB_PANEL_MARKER);
      expect(findTriggerButton('Settings')).toBeUndefined();
    } finally {
      // Guaranteed cleanup for every assertion path.
      lazyProbe.releaseImport();
    }
  });
});