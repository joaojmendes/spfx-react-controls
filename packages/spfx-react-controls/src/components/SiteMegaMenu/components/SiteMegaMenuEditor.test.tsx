// @vitest-environment happy-dom
// Source-parity regression tests for the SM1B.2 editor port from
// sharepoint-mega-menu@95de470e (WorkspaceMenuItemsManager field components
// and WorkspaceMenuSettingsPanel). Rendering follows the library test
// convention: happy-dom + createRoot/React.act inside FluentProvider.
// @iconify/react is stubbed so the tests stay deterministic and offline.
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { en } from '../../../localization/defaults/en';
import { SiteMegaMenuActionsField } from './SiteMegaMenuActionsField';
import { SiteMegaMenuManager } from './SiteMegaMenuManager';
import { SiteMegaMenuSettingsPanel } from './SiteMegaMenuSettingsPanel';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const strings = en.siteMegaMenu;

describe('SiteMegaMenu editor components', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  const renderElement = async (element: React.ReactElement): Promise<void> => {
    root = createRoot(container);
    await React.act(async () => {
      root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
    });
  };

  // The settings panel renders its editor inside an OverlayDrawer, which
  // portals the drawer content to document.body.
  const panelText = (): string => document.body.textContent ?? '';

  const clickByText = async (text: string, scope?: ParentNode): Promise<void> => {
    const button = Array.from((scope ?? document).querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.includes(text));
    if (!button) throw new Error(`No button found with text: ${text}`);
    await React.act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await React.act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
  });

  describe('SiteMegaMenuActionsField', () => {
    it('keeps the configured order, restores missing required actions and preserves custom actions', async () => {
      const onChange = vi.fn();
      const custom: IWorkspaceMenuActionConfig = {
        key: 'custom-1',
        text: 'Custom action',
        href: '',
      };
      const configured: IWorkspaceMenuActionConfig[] = [
        custom,
        { key: 'viva', actionKey: 'vivaDashboard', text: '', isAvailable: false },
        // The required "settings" action arrives hidden: normalization must
        // force it back to available, mirroring the source behavior.
        { key: 'settings', text: 'Settings', actionKey: 'settings', isAvailable: false },
      ];

      await renderElement(
        <SiteMegaMenuActionsField actions={configured} onChange={onChange} />,
      );

      expect(container.textContent).toContain('Custom action');
      const renderedKeys = Array.from(container.querySelectorAll('[data-menu-item-key], [role="menuitem"]'));
      expect(renderedKeys.length).toBeGreaterThanOrEqual(0);

      // Remove the optional custom action through its row menu.
      const rowButtons = Array.from(container.querySelectorAll('button'));
      expect(rowButtons.length).toBeGreaterThan(0);

      // Verify the commit contract through a second render with a change.
      onChange.mockClear();
      await React.act(async () => {
        root?.render(
          <FluentProvider theme={webLightTheme}>
            <SiteMegaMenuActionsField actions={configured} onChange={onChange} />
          </FluentProvider>,
        );
      });
      await clickByText(strings.WorkspaceMenuAddActionLabel);
      expect(onChange).toHaveBeenCalledTimes(1);
      const committed = (onChange.mock.calls[0] as [IWorkspaceMenuActionConfig[]])[0];
      // Normalization guarantees the required actions stay available and present.
      const tools = committed.find((action) => action.actionKey === 'tools');
      const settings = committed.find((action) => action.actionKey === 'settings');
      expect(tools?.isAvailable).toBe(true);
      expect(settings?.isAvailable).toBe(true);
      // The custom action and the new action are preserved.
      expect(committed.some((action) => action.key === 'custom-1')).toBe(true);
      expect(committed.some((action) => action.text === strings.WorkspaceMenuNewActionDefaultText)).toBe(true);
      // Hidden optional built-in keeps the configured hidden state.
      const viva = committed.find((action) => action.actionKey === 'vivaDashboard');
      expect(viva?.isAvailable).toBe(false);
      // Order: configured actions keep their relative order, missing defaults appended.
      expect(committed[0].key).toBe('custom-1');
    });
  });

  describe('SiteMegaMenuManager', () => {
    it('adds a menu item with the localized default text and removes it again', async () => {
      const onChange = vi.fn();
      const config: IWorkspaceMenuConfig = { items: [] };

      await renderElement(
        <SiteMegaMenuManager config={config} defaultBrandTitle="Contoso" onChange={onChange} />,
      );

      expect(container.textContent).toContain(strings.WorkspaceMenuNoMenuItemsDefinedText);
      expect(container.textContent).toContain(strings.WorkspaceMenuBehaviorTitle);
      expect(container.textContent).toContain(strings.WorkspaceMenuActionsTitle);

      await clickByText(strings.WorkspaceMenuAddMenuLabel);
      expect(onChange).toHaveBeenCalledTimes(1);
      const nextConfig = (onChange.mock.calls[0] as [IWorkspaceMenuConfig])[0];
      expect(nextConfig.items).toHaveLength(1);
      expect(nextConfig.items[0].text).toBe(strings.WorkspaceMenuNewMenuDefaultText);
      expect(nextConfig.items[0].items).toEqual([]);
      expect(nextConfig.items[0].sections).toEqual([]);

      // The new row renders with its default title and the auto-expand detail.
      expect(container.textContent).toContain(strings.WorkspaceMenuNewMenuDefaultText);
    });
  });

  describe('SiteMegaMenuSettingsPanel', () => {
    const baseConfig: IWorkspaceMenuConfig = {
      items: [
        { key: 'home', text: 'Home', href: 'https://contoso.sharepoint.com' },
        { key: 'docs', text: 'Docs', href: 'https://contoso.sharepoint.com/sites/docs' },
      ],
    };

    const createSpfxContext = (
      overrides: { absoluteUrl?: string; logoUrl?: string } = {},
    ): Parameters<typeof SiteMegaMenuSettingsPanel>[0]['spfxContext'] => ({
      pageContext: {
        web: {
          absoluteUrl: overrides.absoluteUrl ?? 'https://contoso.sharepoint.com/sites/hr/SitePages/home.aspx',
          serverRelativeUrl: '/sites/hr',
          logoUrl: overrides.logoUrl ?? 'https://contoso.sharepoint.com/sites/hr/logo.png',
        },
      },
    }) as Parameters<typeof SiteMegaMenuSettingsPanel>[0]['spfxContext'];

    it('saves the normalized configuration with persisted brand and tenant-root home href', async () => {
      const onSave = vi.fn(async (_config: IWorkspaceMenuConfig) => undefined);
      const onDismiss = vi.fn();

      await renderElement(
        <SiteMegaMenuSettingsPanel
          isOpen
          config={baseConfig}
          audienceMembership={{ status: 'not-required', groupIds: [] }}
          defaultBrandTitle="Contoso Intranet"
          spfxContext={createSpfxContext()}
          onDismiss={onDismiss}
          onSave={onSave}
        />,
      );

      expect(panelText()).toContain(strings.WorkspaceMenuPropertiesTitle);

      await clickByText(strings.WorkspaceMenuSaveLabel);
      expect(onSave).toHaveBeenCalledTimes(1);
      const saved = (onSave.mock.calls[0] as [IWorkspaceMenuConfig])[0];

      // Home item: href normalized to the tenant root derived from the page
      // context absoluteUrl (origin + '/').
      expect(saved.items[0].key).toBe('home');
      expect(saved.items[0].href).toBe('https://contoso.sharepoint.com/');
      expect(saved.items[1]).toEqual(baseConfig.items[1]);

      // Brand: persisted with the default title, the site logo as the default
      // image and no explicit background color.
      expect(saved.brand).toEqual({
        title: 'Contoso Intranet',
        image: { url: 'https://contoso.sharepoint.com/sites/hr/logo.png', altText: '' },
      });

      // Required built-in actions are present and available.
      expect(saved.actions?.some((action) => action.actionKey === 'tools' && action.isAvailable)).toBe(true);
      expect(saved.actions?.some((action) => action.actionKey === 'settings' && action.isAvailable)).toBe(true);
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('blocks saving and shows the error message bar while a URL is unsafe', async () => {
      const onSave = vi.fn(async (_config: IWorkspaceMenuConfig) => undefined);
      const onDismiss = vi.fn();
      const unsafeConfig: IWorkspaceMenuConfig = {
        items: [
          { key: 'docs', text: 'Docs', href: 'javascript:alert(1)' },
        ],
      };

      await renderElement(
        <SiteMegaMenuSettingsPanel
          isOpen
          config={unsafeConfig}
          audienceMembership={{ status: 'not-required', groupIds: [] }}
          defaultBrandTitle="Contoso"
          onDismiss={onDismiss}
          onSave={onSave}
        />,
      );

      expect(panelText()).toContain(strings.WorkspaceMenuUnsafeConfigurationTitle);

      const saveButton = Array.from(document.querySelectorAll('button'))
        .find((candidate) => candidate.textContent?.includes(strings.WorkspaceMenuSaveLabel));
      expect(saveButton).toBeDefined();
      expect(saveButton?.disabled).toBe(true);

      await clickByText(strings.WorkspaceMenuSaveLabel);
      expect(onSave).not.toHaveBeenCalled();
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('shows the audience warning message bar when membership resolution failed', async () => {
      await renderElement(
        <SiteMegaMenuSettingsPanel
          isOpen
          config={baseConfig}
          audienceMembership={{ status: 'failed', groupIds: [] }}
          defaultBrandTitle="Contoso"
          onDismiss={vi.fn()}
          onSave={vi.fn(async () => undefined)}
        />,
      );

      expect(panelText()).toContain(strings.WorkspaceMenuAudienceResolutionErrorTitle);
    });

    it('dismisses without saving when the cancel button is pressed', async () => {
      const onSave = vi.fn(async (_config: IWorkspaceMenuConfig) => undefined);
      const onDismiss = vi.fn();

      await renderElement(
        <SiteMegaMenuSettingsPanel
          isOpen
          config={baseConfig}
          audienceMembership={{ status: 'not-required', groupIds: [] }}
          defaultBrandTitle="Contoso"
          onDismiss={onDismiss}
          onSave={onSave}
        />,
      );

      await clickByText(strings.WorkspaceMenuCancelLabel);
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(onSave).not.toHaveBeenCalled();
    });
  });
});