// @vitest-environment happy-dom
// Source-parity regression tests for the SM1B.2 editor port from
// sharepoint-mega-menu@95de470e (WorkspaceMenuItemsManager field components
// and WorkspaceMenuSettingsPanel). Rendering follows the library test
// convention: happy-dom + createRoot/React.act inside FluentProvider.
//
// Network isolation: the @iconify/react Icon component is stubbed AND any
// native fetch to api.iconify.design is intercepted. IconPicker's hooks
// (useIconifyIcons / useIconifySearch) call the Iconify REST API directly
// with the global fetch, which the Icon component mock cannot prevent;
// without the fetch interception the tests would emit external DNS requests.
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { LocalizationProvider } from '../../../localization/LocalizationProvider';
import { en } from '../../../localization/defaults/en';
import { fr } from '../../../localization/defaults/fr';
import { SiteMegaMenuActionsField } from './SiteMegaMenuActionsField';
import { SiteMegaMenuManager } from './SiteMegaMenuManager';
import { SiteMegaMenuSettingsPanel } from './SiteMegaMenuSettingsPanel';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const strings = en.siteMegaMenu;
const frStrings = fr.siteMegaMenu;

const ICONIFY_HOST = 'api.iconify.design';

describe('SiteMegaMenu editor components', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;
  let realFetch: typeof fetch;

  const renderElement = async (element: React.ReactElement): Promise<void> => {
    root = createRoot(container);
    await React.act(async () => {
      root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
    });
  };

  // The settings panel renders its editor inside an OverlayDrawer, which
  // portals the drawer content to document.body.
  const panelText = (): string => document.body.textContent ?? '';

  const findButton = (text: string, scope?: ParentNode): HTMLButtonElement | undefined =>
    Array.from((scope ?? document).querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.includes(text));

  const clickButton = async (button: HTMLButtonElement): Promise<void> => {
    await React.act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  };

  const clickByText = async (text: string, scope?: ParentNode): Promise<void> => {
    const button = findButton(text, scope);
    if (!button) throw new Error(`No button found with text: ${text}`);
    await clickButton(button);
  };

  beforeAll(() => {
    realFetch = globalThis.fetch;
    vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
      if (url.includes(ICONIFY_HOST)) {
        // Deterministic empty Iconify payload; the picker renders its empty
        // state instead of reaching the network.
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ icons: {} }),
        } as Response);
      }
      return realFetch(input, init);
    }));
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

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
      const configured: IWorkspaceMenuActionConfig[] = [
        { key: 'custom-1', text: 'Custom action', href: '' },
        { key: 'viva', actionKey: 'vivaDashboard', text: '', isAvailable: false },
        // The required "settings" action arrives hidden: normalization must
        // force it back to available, mirroring the source behavior.
        { key: 'settings', text: strings.WorkspaceMenuSettingsActionLabel, actionKey: 'settings', isAvailable: false },
      ];

      await renderElement(
        <SiteMegaMenuActionsField actions={configured} onChange={onChange} />,
      );

      const rendered = container.textContent ?? '';

      // Configured order: the custom action renders before the built-ins.
      const customIndex = rendered.indexOf('Custom action');
      const hiddenIndex = rendered.indexOf(strings.WorkspaceMenuActionHiddenLabel);
      expect(customIndex).toBeGreaterThanOrEqual(0);
      // Only the hidden optional built-in ("Viva Dashboard") shows the hidden
      // marker; the required "settings" action was forced back to available.
      expect(rendered.split(strings.WorkspaceMenuActionHiddenLabel).length - 1).toBe(1);
      expect(customIndex).toBeLessThan(hiddenIndex);

      // Missing required default ("tools") is appended by normalization.
      expect(rendered).toContain(strings.WorkspaceMenuToolsActionLabel);
      // The configured hidden optional built-in (textless, at index 1) keeps
      // its hidden state and renders with the localized fallback title,
      // mirroring the source ActionRow behavior.
      expect(rendered).toContain(`${strings.WorkspaceMenuActionFallbackLabel} 2`);
      expect(rendered.indexOf(`${strings.WorkspaceMenuActionFallbackLabel} 2`)).toBeLessThan(hiddenIndex);

      // Add a new action through the real button and verify the committed,
      // normalized payload.
      onChange.mockClear();
      await clickByText(strings.WorkspaceMenuAddActionLabel);
      expect(onChange).toHaveBeenCalledTimes(1);
      const committed = (onChange.mock.calls[0] as [IWorkspaceMenuActionConfig[]])[0];

      // Normalization guarantees the required actions stay available and present.
      const tools = committed.find((action) => action.actionKey === 'tools');
      const settings = committed.find((action) => action.actionKey === 'settings');
      expect(tools?.isAvailable).toBe(true);
      expect(settings?.isAvailable).toBe(true);
      // The custom action and the new localized action are preserved.
      expect(committed[0]).toMatchObject({ key: 'custom-1', text: 'Custom action' });
      expect(committed.some((action) => action.text === strings.WorkspaceMenuNewActionDefaultText)).toBe(true);
      // Hidden optional built-in keeps the configured hidden state.
      const viva = committed.find((action) => action.actionKey === 'vivaDashboard');
      expect(viva?.isAvailable).toBe(false);
      // Order: configured actions keep their relative order, missing defaults
      // are appended after them, and the newly added custom action comes last.
      const vivaIndex = committed.findIndex((action) => action.actionKey === 'vivaDashboard');
      const toolsIndex = committed.findIndex((action) => action.actionKey === 'tools');
      expect(vivaIndex).toBeLessThan(toolsIndex);
      const orderKeys = committed.map((action) => action.actionKey ?? action.key);
      expect(orderKeys.slice(0, 5)).toEqual([
        'custom-1',
        'vivaDashboard',
        'settings',
        'tools',
        'm365ServiceHealth',
      ]);
      expect(orderKeys[5]).not.toBeUndefined();
      expect(committed[5].key.startsWith('action-')).toBe(true);
    });
  });

  describe('SiteMegaMenuManager', () => {
    it('adds a menu item with the localized default text and removes it again through the row menu', async () => {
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

      // Remove the row through its ButtonMenu (icon-only trigger). Every
      // ButtonMenu trigger renders as a Fluent MenuButton, and the actions
      // section renders before the items section, so the item row trigger is
      // the last MenuButton in DOM order.
      onChange.mockClear();
      const menuTriggers = Array.from(container.querySelectorAll<HTMLButtonElement>('button.fui-MenuButton'));
      expect(menuTriggers.length).toBeGreaterThan(0);
      await clickButton(menuTriggers[menuTriggers.length - 1]);

      const deleteItem = Array.from(document.querySelectorAll('[role="menuitem"]'))
        .find((candidate) => candidate.textContent?.includes(strings.WorkspaceMenuDeleteLabel));
      expect(deleteItem).toBeDefined();
      await clickButton(deleteItem as HTMLButtonElement);

      expect(onChange).toHaveBeenCalledTimes(1);
      const afterDelete = (onChange.mock.calls[0] as [IWorkspaceMenuConfig])[0];
      expect(afterDelete.items).toHaveLength(0);
      expect(container.textContent).toContain(strings.WorkspaceMenuNoMenuItemsDefinedText);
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

      const saveButton = findButton(strings.WorkspaceMenuSaveLabel);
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
          onSave={vi.fn(async (_config: IWorkspaceMenuConfig) => undefined)}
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

    it('re-opens with a fresh clone of the authoritative configuration', async () => {
      const onSave = vi.fn(async (_config: IWorkspaceMenuConfig) => undefined);
      const onDismiss = vi.fn();
      const config: IWorkspaceMenuConfig = {
        items: [{ key: 'docs', text: 'Docs', href: 'https://contoso.sharepoint.com/sites/docs' }],
      };

      // Closed first: the initial draft is cloned while closed.
      await renderElement(
        <SiteMegaMenuSettingsPanel
          isOpen={false}
          config={config}
          audienceMembership={{ status: 'not-required', groupIds: [] }}
          defaultBrandTitle="Contoso"
          onDismiss={onDismiss}
          onSave={onSave}
        />,
      );

      // Re-open: the draft must reflect the authoritative configuration.
      await React.act(async () => {
        root?.render(
          <FluentProvider theme={webLightTheme}>
            <SiteMegaMenuSettingsPanel
              isOpen
              config={config}
              audienceMembership={{ status: 'not-required', groupIds: [] }}
              defaultBrandTitle="Contoso"
              onDismiss={onDismiss}
              onSave={onSave}
            />
          </FluentProvider>,
        );
      });
      expect(panelText()).toContain('Docs');

      // Authoritative refresh while open resets the draft to the new config.
      const refreshed: IWorkspaceMenuConfig = {
        items: [
          { key: 'docs', text: 'Docs', href: 'https://contoso.sharepoint.com/sites/docs' },
          { key: 'hr', text: 'HR Portal', href: 'https://contoso.sharepoint.com/sites/hr' },
        ],
      };
      await React.act(async () => {
        root?.render(
          <FluentProvider theme={webLightTheme}>
            <SiteMegaMenuSettingsPanel
              isOpen
              config={refreshed}
              audienceMembership={{ status: 'not-required', groupIds: [] }}
              defaultBrandTitle="Contoso"
              onDismiss={onDismiss}
              onSave={onSave}
            />
          </FluentProvider>,
        );
      });
      expect(panelText()).toContain('HR Portal');
      expect(panelText()).not.toContain(strings.WorkspaceMenuNewMenuDefaultText);
    });

    it('keeps unsaved edits across a locale switch and persists them on save', async () => {
      const onSave = vi.fn(async (_config: IWorkspaceMenuConfig) => undefined);
      const onDismiss = vi.fn();
      const iconifyFetches = (): number =>
        (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
          .map((call) => String(call[0]))
          .filter((url) => url.includes(ICONIFY_HOST)).length;
      const iconifyCallsBefore = iconifyFetches();

      const renderWithLocale = async (locale: string): Promise<void> => {
        if (!root) root = createRoot(container);
        await React.act(async () => {
          root?.render(
            <FluentProvider theme={webLightTheme}>
              <LocalizationProvider locale={locale}>
                <SiteMegaMenuSettingsPanel
                  isOpen
                  config={baseConfig}
                  audienceMembership={{ status: 'not-required', groupIds: [] }}
                  defaultBrandTitle="Contoso"
                  spfxContext={createSpfxContext()}
                  onDismiss={onDismiss}
                  onSave={onSave}
                />
              </LocalizationProvider>
            </FluentProvider>,
          );
        });
      };

      // The provider loads locale bundles asynchronously; flush macrotasks
      // until the expected label appears (bounded to avoid an infinite loop).
      const waitForText = async (text: string): Promise<void> => {
        for (let attempt = 0; attempt < 20 && !panelText().includes(text); attempt += 1) {
          await React.act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
          });
        }
      };

      // Open in English with the two configured items.
      await renderWithLocale('en');
      expect(panelText()).toContain(strings.WorkspaceMenuPropertiesTitle);

      // Add a third item while open.
      await clickByText(strings.WorkspaceMenuAddMenuLabel);
      expect(panelText()).toContain(strings.WorkspaceMenuNewMenuDefaultText);

      // Switch the locale to French while the editor is open. The provider
      // loads the bundle asynchronously, so flush until the label updates.
      await renderWithLocale('fr');
      await waitForText(frStrings.WorkspaceMenuPropertiesTitle);
      expect(panelText()).toContain(frStrings.WorkspaceMenuPropertiesTitle);
      expect(panelText()).toContain(frStrings.WorkspaceMenuAddMenuLabel);
      expect(panelText()).toContain(frStrings.WorkspaceMenuBehaviorTitle);

      // The unsaved third item survived the locale switch, alongside the two
      // configured items. Draft item labels are user data: not translated.
      expect(panelText()).toContain('Home');
      expect(panelText()).toContain('Docs');
      expect(panelText()).toContain(strings.WorkspaceMenuNewMenuDefaultText);

      // A new item created after the switch uses the active (French) locale,
      // while the previously created custom label is untouched.
      await clickByText(frStrings.WorkspaceMenuAddMenuLabel);
      expect(panelText()).toContain(frStrings.WorkspaceMenuNewMenuDefaultText);
      expect(panelText()).toContain(strings.WorkspaceMenuNewMenuDefaultText);

      // Save: every item is persisted in order, with the original titles.
      await clickByText(frStrings.WorkspaceMenuSaveLabel);
      expect(onSave).toHaveBeenCalledTimes(1);
      const saved = (onSave.mock.calls[0] as [IWorkspaceMenuConfig])[0];
      expect(saved.items).toHaveLength(4);
      expect(saved.items.map((item) => item.text)).toEqual([
        'Home',
        'Docs',
        strings.WorkspaceMenuNewMenuDefaultText,
        frStrings.WorkspaceMenuNewMenuDefaultText,
      ]);
      expect(onDismiss).toHaveBeenCalledTimes(1);

      // Every Iconify interaction stayed on the intercepted local stub.
      expect(iconifyFetches()).toBeGreaterThan(iconifyCallsBefore);
    });
  });
});