// @vitest-environment happy-dom

// Deterministic tests for the SM2B copy-first port of the source
// SharePointMegaMenuActions (sharepoint-mega-menu@95de470e). The source
// repository shipped no tests for this component, so this suite is new: it
// pins the authorization gating of the settings action, the onOpen/onNavigate
// dispatch and the minimal SPFxThemeContext adaptation that lets the library
// CustomTooltip render outside SPFxControlsProvider.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteMegaMenuActions } from './SiteMegaMenuActions';
import type { ISiteMegaMenuActionsProps } from '../models/ISiteMegaMenuActionsProps';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const settingsAction: IWorkspaceMenuActionConfig = {
  key: 'settings',
  actionKey: 'settings',
  text: 'Settings',
  isAvailable: true,
};

const linkAction: IWorkspaceMenuActionConfig = {
  key: 'docs',
  actionKey: 'docs',
  text: 'Documents',
  href: 'https://contoso.sharepoint.com/sites/project/SiteAssets/SitePages/docs.aspx',
  isAvailable: true,
};

const unavailableAction: IWorkspaceMenuActionConfig = {
  key: 'retired',
  actionKey: 'retired',
  text: 'Retired',
  href: 'https://contoso.sharepoint.com/',
  isAvailable: false,
};

interface IHarnessProps {
  props: Partial<ISiteMegaMenuActionsProps> & Pick<ISiteMegaMenuActionsProps, 'canManageMenu'>;
}

let lastProps: ISiteMegaMenuActionsProps | undefined;

const Harness: React.FC<IHarnessProps> = ({ props }) => {
  const merged: ISiteMegaMenuActionsProps = {
    actions: [],
    onOpen: vi.fn(),
    onToolAdd: vi.fn(),
    onToolEdit: vi.fn(),
    onToolDelete: vi.fn(),
    onToolsReorder: vi.fn(),
    onNavigate: vi.fn(),
    ...props,
  };
  lastProps = merged;
  return <SiteMegaMenuActions {...merged} />;
};

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderHarness = (props: IHarnessProps['props']): void => {
  root = createRoot(container!);
  React.act(() => {
    root!.render(<Harness props={props} />);
  });
};

const findButtonByLabel = (label: string): HTMLButtonElement | undefined =>
  Array.from(container!.querySelectorAll('button'))
    .find((button) => button.getAttribute('aria-label') === label);

const clickButton = async (label: string): Promise<HTMLButtonElement> => {
  const button = findButtonByLabel(label);
  expect(button, `button with aria-label "${label}"`).toBeDefined();
  await React.act(async () => {
    button!.click();
  });
  return button!;
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  if (root) React.act(() => root!.unmount());
  root = undefined;
  lastProps = undefined;
  container?.remove();
  container = undefined;
  vi.restoreAllMocks();
});

describe('SiteMegaMenuActions', () => {
  it('hides the settings action when the user cannot manage the menu and renders nothing without visible actions', () => {
    renderHarness({
      canManageMenu: false,
      actions: [settingsAction, unavailableAction],
    });

    expect(findButtonByLabel('Settings')).toBeUndefined();
    // The unavailable non-settings action is hidden too, leaving no visible
    // actions: the source returns null in that case.
    expect(container!.querySelector('button')).toBeNull();

    renderHarness({ canManageMenu: false, actions: [] });
    expect(container!.querySelector('button')).toBeNull();
  });

  it('exposes the settings action only to managers and dispatches onOpen for it', async () => {
    renderHarness({
      canManageMenu: true,
      actions: [settingsAction],
    });

    await clickButton('Settings');
    expect(lastProps?.onOpen).toHaveBeenCalledWith('settings');
    expect(lastProps?.onNavigate).not.toHaveBeenCalled();
  });

  it('dispatches onNavigate with the configured href for non-settings actions', async () => {
    renderHarness({
      canManageMenu: false,
      actions: [linkAction],
    });

    await clickButton('Documents');
    expect(lastProps?.onOpen).not.toHaveBeenCalled();
    expect(lastProps?.onNavigate).toHaveBeenCalledWith(linkAction.href, expect.anything());
  });

  it('renders without SPFxControlsProvider thanks to the minimal theme-context provider', () => {
    // Regression guard for the CustomTooltip adaptation: the library
    // CustomTooltip throws outside a theme context; the component supplies
    // the minimal context itself, so plain rendering must succeed.
    expect(() => renderHarness({
      canManageMenu: true,
      actions: [settingsAction, linkAction],
    })).not.toThrow();
    expect(findButtonByLabel('Settings')).toBeDefined();
    expect(findButtonByLabel('Documents')).toBeDefined();
  });

  // SM2B runtime-integration hardening regressions: every hook must execute
  // unconditionally, so the SAME component instance can transition between
  // zero and multiple visible actions in both directions without React
  // hook-order reconciliation errors.
  const rerenderHarness = (props: IHarnessProps['props']): void => {
    React.act(() => {
      root!.render(<Harness props={props} />);
    });
  };

  it('transitions the same instance from multiple visible actions to zero and back without hook-order errors', () => {
    // Multiple visible actions first (settings + link).
    renderHarness({
      canManageMenu: true,
      actions: [settingsAction, linkAction],
    });
    expect(findButtonByLabel('Settings')).toBeDefined();
    expect(findButtonByLabel('Documents')).toBeDefined();

    // -> zero visible actions: authorization revoked and the link retired.
    rerenderHarness({
      canManageMenu: false,
      actions: [settingsAction, unavailableAction],
    });
    expect(container!.querySelector('button')).toBeNull();

    // -> zero visible actions via an empty list.
    rerenderHarness({ canManageMenu: true, actions: [] });
    expect(container!.querySelector('button')).toBeNull();

    // -> multiple visible actions again.
    rerenderHarness({
      canManageMenu: true,
      actions: [settingsAction, linkAction],
    });
    expect(findButtonByLabel('Settings')).toBeDefined();
    expect(findButtonByLabel('Documents')).toBeDefined();
  });

  it('transitions the same instance from zero visible actions to multiple and back driven only by canManageMenu', () => {
    // Start with zero visible actions: only the manager-gated settings action.
    renderHarness({
      canManageMenu: false,
      actions: [settingsAction],
    });
    expect(container!.querySelector('button')).toBeNull();

    // -> multiple visible actions when management is granted.
    rerenderHarness({ canManageMenu: true, actions: [settingsAction] });
    expect(findButtonByLabel('Settings')).toBeDefined();

    // -> zero again when management is revoked on the same instance.
    rerenderHarness({ canManageMenu: false, actions: [settingsAction] });
    expect(container!.querySelector('button')).toBeNull();
  });
});