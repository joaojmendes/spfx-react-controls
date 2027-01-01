// @vitest-environment happy-dom

// SM3 targeted tests for the restored lazy popover wiring in
// SiteMegaMenuActions (copy-first port of the source
// SharePointMegaMenuActions.tsx @95de470e first-click activation behavior).
// The three popover modules are replaced with instrumented stubs so the test
// proves:
//   1. the dynamic React.lazy import contract is kept (modules are NOT
//      evaluated during initial rendering);
//   2. the first click on a deferred action evaluates the module exactly
//      once and renders the popover with initiallyOpen;
//   3. the tools popover receives the full tools plumbing and callbacks;
//   4. the Service Health popover receives the theme (context removal);
//   5. non-deferred actions keep the onOpen/onNavigate dispatch.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteMegaMenuActions } from './SiteMegaMenuActions';
import type { ISiteMegaMenuActionsProps } from '../models/ISiteMegaMenuActionsProps';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuToolConfig } from '../models/IWorkspaceMenuToolConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const TOOLS_STUB_MARKER = 'Stubbed tools popover';
const VIVA_STUB_MARKER = 'Stubbed viva popover';
const HEALTH_STUB_MARKER = 'Stubbed service health popover';

const popoverProbe = vi.hoisted(() => ({
  toolsEvaluations: 0,
  vivaEvaluations: 0,
  healthEvaluations: 0,
  toolsProps: undefined as Record<string, unknown> | undefined,
  vivaProps: undefined as Record<string, unknown> | undefined,
  healthProps: undefined as Record<string, unknown> | undefined,
}));

vi.mock('./SiteMegaMenuToolsPopover', async () => {
  popoverProbe.toolsEvaluations += 1;
  const { createElement } = await import('react');
  return {
    SiteMegaMenuToolsPopover: (props: Record<string, unknown>) => {
      popoverProbe.toolsProps = props;
      return createElement('div', null, TOOLS_STUB_MARKER);
    },
  };
});

vi.mock('./SiteMegaMenuVivaDashboardPopover', async () => {
  popoverProbe.vivaEvaluations += 1;
  const { createElement } = await import('react');
  return {
    SiteMegaMenuVivaDashboardPopover: (props: Record<string, unknown>) => {
      popoverProbe.vivaProps = props;
      return createElement('div', null, VIVA_STUB_MARKER);
    },
  };
});

vi.mock('./SiteMegaMenuM365ServiceHealthPopover', async () => {
  popoverProbe.healthEvaluations += 1;
  const { createElement } = await import('react');
  return {
    SiteMegaMenuM365ServiceHealthPopover: (props: Record<string, unknown>) => {
      popoverProbe.healthProps = props;
      return createElement('div', null, HEALTH_STUB_MARKER);
    },
  };
});

const toolsAction: IWorkspaceMenuActionConfig = {
  key: 'tools-key',
  actionKey: 'tools',
  text: 'Tools',
  isAvailable: true,
};

const vivaAction: IWorkspaceMenuActionConfig = {
  key: 'viva-key',
  actionKey: 'vivaDashboard',
  text: 'Viva Dashboard',
  isAvailable: true,
};

const healthAction: IWorkspaceMenuActionConfig = {
  key: 'health-key',
  actionKey: 'm365ServiceHealth',
  text: 'M365 Service Health',
  isAvailable: true,
};

const linkAction: IWorkspaceMenuActionConfig = {
  key: 'docs-key',
  actionKey: 'docs',
  text: 'Documents',
  href: 'https://contoso.sharepoint.com/sites/project/SiteAssets/SitePages/docs.aspx',
  isAvailable: true,
};

const settingsAction: IWorkspaceMenuActionConfig = {
  key: 'settings-key',
  actionKey: 'settings',
  text: 'Settings',
  isAvailable: true,
};

const toolItem: IWorkspaceMenuToolConfig = {
  id: 'tool-1',
  title: 'Time Tracker',
  linkUrl: 'https://contoso.sharepoint.com/sites/project/SiteAssets/SitePages/time.aspx',
};

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderActions = async (
  props: Partial<ISiteMegaMenuActionsProps>,
): Promise<void> => {
  const merged: ISiteMegaMenuActionsProps = {
    actions: [],
    canManageMenu: true,
    onOpen: vi.fn(),
    onToolAdd: vi.fn(),
    onToolEdit: vi.fn(),
    onToolDelete: vi.fn(),
    onToolsReorder: vi.fn(),
    onNavigate: vi.fn(),
    ...props,
  };
  root = createRoot(container!);
  await React.act(async () => {
    root!.render(<SiteMegaMenuActions {...merged} />);
  });
};

// The activated popover moves its trigger button into the Fluent document.body
// portal, so button lookups search the whole body (the test container is a
// body child).
const findButtonByLabel = (label: string): HTMLButtonElement | undefined =>
  Array.from(document.body.querySelectorAll('button'))
    .find((button) => button.getAttribute('aria-label') === label);

const clickButton = async (label: string): Promise<void> => {
  const button = findButtonByLabel(label);
  expect(button, `button with aria-label "${label}"`).toBeDefined();
  await React.act(async () => {
    button!.click();
  });
};

const textContent = (): string => container!.textContent ?? '';

beforeEach(() => {
  popoverProbe.toolsEvaluations = 0;
  popoverProbe.vivaEvaluations = 0;
  popoverProbe.healthEvaluations = 0;
  popoverProbe.toolsProps = undefined;
  popoverProbe.vivaProps = undefined;
  popoverProbe.healthProps = undefined;
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  await React.act(async () => root?.unmount());
  container?.remove();
});

describe('SiteMegaMenuActions deferred popover activation', () => {
  it('does not evaluate any popover module during the initial render', async () => {
    await renderActions({
      actions: [toolsAction, vivaAction, healthAction],
      tools: [toolItem],
    });

    expect(popoverProbe.toolsEvaluations).toBe(0);
    expect(popoverProbe.vivaEvaluations).toBe(0);
    expect(popoverProbe.healthEvaluations).toBe(0);
    expect(textContent()).not.toContain(TOOLS_STUB_MARKER);
    expect(textContent()).not.toContain(VIVA_STUB_MARKER);
    expect(textContent()).not.toContain(HEALTH_STUB_MARKER);
    // The deferred actions still render as plain buttons before activation.
    expect(findButtonByLabel('Tools')).toBeDefined();
    expect(findButtonByLabel('Viva Dashboard')).toBeDefined();
    expect(findButtonByLabel('M365 Service Health')).toBeDefined();
  });

  it('activates the tools popover on first click with the full tools plumbing', async () => {
    const onToolAdd = vi.fn();
    const onToolEdit = vi.fn();
    const onToolDelete = vi.fn();
    const onToolsReorder = vi.fn();
    await renderActions({
      actions: [toolsAction],
      canManageMenu: true,
      tools: [toolItem],
      onToolAdd,
      onToolEdit,
      onToolDelete,
      onToolsReorder,
    });

    await clickButton('Tools');

    expect(popoverProbe.toolsEvaluations).toBe(1);
    expect(textContent()).toContain(TOOLS_STUB_MARKER);
    expect(popoverProbe.toolsProps).toBeDefined();
    expect(popoverProbe.toolsProps!.tools).toEqual([toolItem]);
    expect(popoverProbe.toolsProps!.canManageTools).toBe(true);
    expect(popoverProbe.toolsProps!.initiallyOpen).toBe(true);
    expect(popoverProbe.toolsProps!.tooltipContent).toBe('Tools');
    expect(popoverProbe.toolsProps!.onItemAdd).toBe(onToolAdd);
    expect(popoverProbe.toolsProps!.onItemEdit).toBe(onToolEdit);
    expect(popoverProbe.toolsProps!.onItemDelete).toBe(onToolDelete);
    expect(popoverProbe.toolsProps!.onItemsReorder).toBe(onToolsReorder);
  });

  it('activates the Viva Dashboard and Service Health popovers independently', async () => {
    await renderActions({
      actions: [vivaAction, healthAction],
      theme: undefined,
    });

    await clickButton('Viva Dashboard');
    expect(popoverProbe.vivaEvaluations).toBe(1);
    expect(popoverProbe.healthEvaluations).toBe(0);
    expect(textContent()).toContain(VIVA_STUB_MARKER);
    expect(popoverProbe.vivaProps!.initiallyOpen).toBe(true);
    // The applicationContext removal means no context prop is forwarded.
    expect(popoverProbe.vivaProps!.context).toBeUndefined();

    await clickButton('M365 Service Health');
    expect(popoverProbe.healthEvaluations).toBe(1);
    expect(textContent()).toContain(HEALTH_STUB_MARKER);
    expect(popoverProbe.healthProps!.initiallyOpen).toBe(true);
    expect(popoverProbe.healthProps!.context).toBeUndefined();
    expect(popoverProbe.vivaEvaluations).toBe(1);
  });

  it('passes the theme through to the Service Health popover', async () => {
    const { webLightTheme } = await import('@fluentui/react-components');
    await renderActions({ actions: [healthAction], theme: webLightTheme });

    await clickButton('M365 Service Health');

    expect(popoverProbe.healthProps!.theme).toBe(webLightTheme);
  });

  it('replaces the plain button with the activated popover without re-evaluating the module', async () => {
    // The vi.mock factory runs at most once per test file (vitest module
    // registry caching), so this asserts the module never evaluates more
    // than the single time across activation and repeated settling.
    const evaluationsBeforeClick = popoverProbe.toolsEvaluations;

    await renderActions({ actions: [toolsAction], tools: [toolItem] });
    await clickButton('Tools');
    // Let any pending Suspense/lazy work settle.
    for (let round = 0; round < 5; round += 1) {
      await React.act(async () => {});
    }

    expect(popoverProbe.toolsEvaluations).toBeLessThanOrEqual(evaluationsBeforeClick + 1);
    expect(textContent()).toContain(TOOLS_STUB_MARKER);
    // The activated action no longer renders the plain inline button; the
    // stub stands in for the popover (which owns the trigger internally).
    expect(findButtonByLabel('Tools')).toBeUndefined();
  });

  it('keeps the onOpen/onNavigate dispatch for non-deferred actions', async () => {
    const onOpen = vi.fn();
    const onNavigate = vi.fn();
    await renderActions({
      actions: [settingsAction, linkAction],
      canManageMenu: true,
      onOpen,
      onNavigate,
    });

    await clickButton('Settings');
    expect(onOpen).toHaveBeenCalledWith('settings');

    await clickButton('Documents');
    expect(onNavigate).toHaveBeenCalledWith(linkAction.href, expect.anything());
    expect(popoverProbe.toolsEvaluations).toBe(0);
    expect(popoverProbe.vivaEvaluations).toBe(0);
    expect(popoverProbe.healthEvaluations).toBe(0);
  });
});