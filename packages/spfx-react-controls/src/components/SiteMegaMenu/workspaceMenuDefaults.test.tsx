// Focused tests for the ported defaults/mapping behavior of
// workspaceMenuDefaults.tsx (copied from sharepoint-mega-menu@95de470e).
import * as React from 'react';
import { describe, expect, it } from 'vitest';
import {
  defaultWorkspaceMenuActions,
  defaultWorkspaceMenuConfig,
  normalizeWorkspaceMenuConfig,
  toMegaMenuItem,
} from './workspaceMenuDefaults';
import { en } from '../../localization/defaults/en';
import { pt } from '../../localization/defaults/pt';
import type { IWorkspaceMenuActionConfig } from './models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuItemConfig } from './models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuConfig } from './models/IWorkspaceMenuConfig';

const strings = en.siteMegaMenu;
const common = en.common;

const getActions = (config: IWorkspaceMenuConfig): IWorkspaceMenuActionConfig[] =>
  config.actions ?? [];

describe('defaultWorkspaceMenuActions', () => {
  it('returns the four built-in actions in the original order', () => {
    const actions = defaultWorkspaceMenuActions(strings);
    expect(actions.map((action) => action.actionKey)).toEqual([
      'tools',
      'settings',
      'vivaDashboard',
      'm365ServiceHealth',
    ]);
    expect(actions.every((action) => action.isAvailable === true)).toBe(true);
  });
});

describe('normalizeWorkspaceMenuConfig', () => {
  it('applies default options, actions, tools and empty items for an empty config', () => {
    const normalized = normalizeWorkspaceMenuConfig(undefined, strings, common);
    expect(normalized.options).toEqual({
      panelWidth: 820,
      mobileBreakpoint: 760,
      overflowMenuLabel: 'More',
      mobileMenuLabel: 'Open',
      closeMobileMenuLabel: 'Close',
    });
    expect(getActions(normalized).map((action) => action.actionKey)).toEqual([
      'tools',
      'settings',
      'vivaDashboard',
      'm365ServiceHealth',
    ]);
    expect(normalized.tools).toEqual([]);
    expect(normalized.items).toEqual(defaultWorkspaceMenuConfig(strings, common).items);
  });

  it('merges configured options over the defaults', () => {
    const normalized = normalizeWorkspaceMenuConfig(
      {
        items: [],
        options: { panelWidth: 1000 },
      },
      strings,
      common,
    );
    expect(normalized.options?.panelWidth).toBe(1000);
    expect(normalized.options?.mobileBreakpoint).toBe(760);
    expect(normalized.options?.overflowMenuLabel).toBe('More');
  });

  it('keeps required built-in actions locked to their key and availability', () => {
    const configured: IWorkspaceMenuActionConfig = {
      key: 'custom-key',
      actionKey: 'settings',
      text: 'Custom settings',
      isAvailable: false,
    };
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [configured] }, strings, common);
    const settings = getActions(normalized).find((action) => action.actionKey === 'settings');
    expect(settings).toBeDefined();
    expect(settings?.key).toBe('settings');
    expect(settings?.isAvailable).toBe(true);
    expect(settings?.text).toBe('Custom settings');
  });

  it('allows optional built-in actions to be hidden while keeping default identity', () => {
    const configured: IWorkspaceMenuActionConfig = {
      key: 'custom-key',
      actionKey: 'vivaDashboard',
      text: 'My dashboard',
      isAvailable: false,
    };
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [configured] }, strings, common);
    const viva = getActions(normalized).find((action) => action.actionKey === 'vivaDashboard');
    expect(viva?.key).toBe('vivaDashboard');
    expect(viva?.isAvailable).toBe(false);
    expect(viva?.text).toBe('My dashboard');
  });

  it('keeps custom actions and appends the missing default actions', () => {
    const custom: IWorkspaceMenuActionConfig = {
      key: 'home',
      text: 'Home',
      href: 'https://contoso.sharepoint.com',
    };
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [custom] }, strings, common);
    expect(getActions(normalized)[0].actionKey).toBeUndefined();
    expect(getActions(normalized)[0].key).toBe('home');
    expect(getActions(normalized)[0].isAvailable).toBe(true);
    expect(getActions(normalized).slice(1).map((action) => action.actionKey)).toEqual([
      'tools',
      'settings',
      'vivaDashboard',
      'm365ServiceHealth',
    ]);
  });
});

describe("localization integration", () => {
  const ptStrings = pt.siteMegaMenu;
  const ptCommon = pt.common;

  it('localizes the default option and built-in action labels', () => {
    const config = defaultWorkspaceMenuConfig(ptStrings, ptCommon);
    expect(config.options?.overflowMenuLabel).toBe('Mais');
    expect(config.options?.mobileMenuLabel).toBe(ptStrings.WorkspaceMenuOpenLabel);
    expect(config.options?.closeMobileMenuLabel).toBe(ptCommon.close);
    expect(config.actions?.map((action) => action.text)).toEqual([
      ptStrings.WorkspaceMenuToolsActionLabel,
      ptStrings.WorkspaceMenuSettingsActionLabel,
      ptStrings.WorkspaceMenuVivaDashboardActionLabel,
      ptStrings.WorkspaceMenuM365ServiceHealthActionLabel,
    ]);
  });

  it('preserves configured option labels and user-defined action text when the locale changes', () => {
    const persisted: IWorkspaceMenuConfig = {
      options: {
        panelWidth: 900,
        overflowMenuLabel: 'Meu overflow',
        mobileMenuLabel: 'Meu móvel',
        closeMobileMenuLabel: 'Meu fechar',
      },
      actions: [
        { key: 'tools', actionKey: 'tools', text: 'Minhas ferramentas' },
        { key: 'home', text: 'Início', href: 'https://contoso.sharepoint.com' },
      ],
      tools: [],
      items: [],
    };
    const frozen = JSON.parse(JSON.stringify(persisted)) as IWorkspaceMenuConfig;

    const enNormalized = normalizeWorkspaceMenuConfig(persisted, strings, common);
    const ptNormalized = normalizeWorkspaceMenuConfig(persisted, ptStrings, ptCommon);

    // Persisted user labels survive normalization in both locales untouched.
    for (const normalized of [enNormalized, ptNormalized]) {
      expect(normalized.options).toMatchObject(persisted.options!);
      const tools = getActions(normalized).find((action) => action.actionKey === 'tools');
      expect(tools?.text).toBe('Minhas ferramentas');
      const home = getActions(normalized).find((action) => action.key === 'home');
      expect(home?.text).toBe('Início');
    }

    // Defaults unset by the user follow the active locale …
    const minimal: IWorkspaceMenuConfig = { options: { panelWidth: 900 }, tools: [], items: [] };
    const enMinimal = normalizeWorkspaceMenuConfig(minimal, strings, common);
    const ptMinimal = normalizeWorkspaceMenuConfig(minimal, ptStrings, ptCommon);
    expect(enMinimal.options?.overflowMenuLabel).toBe('More');
    expect(ptMinimal.options?.overflowMenuLabel).toBe('Mais');
    // … while explicitly persisted labels never change with the locale.
    expect(enNormalized.options?.overflowMenuLabel).toBe('Meu overflow');
    expect(ptNormalized.options?.overflowMenuLabel).toBe('Meu overflow');

    // Normalization never mutates the persisted configuration object.
    expect(persisted).toEqual(frozen);
  });

  it('localizes the action fallback label for text-less custom actions', () => {
    const normalized = normalizeWorkspaceMenuConfig(
      { items: [], actions: [{ key: 'home', text: '' }] },
      ptStrings,
      ptCommon,
    );
    expect(getActions(normalized)[0].text).toBe(ptStrings.WorkspaceMenuActionFallbackLabel);
  });

  it('localizes the panel footer link fallback label', () => {
    const collectText = (node: unknown, acc: string[] = []): string[] => {
      if (node == null || typeof node === 'boolean') return acc;
      if (typeof node === 'string' || typeof node === 'number') {
        acc.push(String(node));
        return acc;
      }
      if (Array.isArray(node)) {
        for (const child of node) {
          collectText(child, acc);
        }
        return acc;
      }
      if (React.isValidElement(node)) {
        collectText((node.props as { children?: unknown }).children, acc);
      }
      return acc;
    };

    const itemWithTextlessButton: IWorkspaceMenuItemConfig = {
      key: 'docs',
      text: 'Docs',
      panelFooterButtons: [{ key: 'b', text: '', href: 'https://contoso.sharepoint.com' }],
    };
    const enText = collectText(
      toMegaMenuItem(itemWithTextlessButton, strings).panelFooter,
    );
    const ptText = collectText(
      toMegaMenuItem(itemWithTextlessButton, ptStrings).panelFooter,
    );

    // en and pt happen to share the value "Link" for this key; assert the
    // resolved bundle value is what reaches the rendered tree.
    expect(enText).toContain(strings.WorkspaceMenuLinkFallbackLabel);
    expect(ptText).toContain(ptStrings.WorkspaceMenuLinkFallbackLabel);
  });
});

describe('toMegaMenuItem', () => {
  const baseItem: IWorkspaceMenuItemConfig = {
    key: 'docs',
    text: 'Documents',
    description: 'Team documents',
    href: 'https://contoso.sharepoint.com/sites/docs',
    icon: 'fluent:document-20-regular',
    overflowPriority: 2,
  };

  it('maps link fields and keeps safe navigation targets', () => {
    const item = toMegaMenuItem(baseItem, strings);
    expect(item.key).toBe('docs');
    expect(item.text).toBe('Documents');
    expect(item.description).toBe('Team documents');
    expect(item.href).toBe('https://contoso.sharepoint.com/sites/docs');
    expect(item.overflowPriority).toBe(2);
    expect(item.icon).toBeDefined();
  });

  it('drops unsafe navigation targets', () => {
    const item = toMegaMenuItem({ ...baseItem, href: 'javascript:alert(1)' }, strings);
    expect(item.href).toBeUndefined();
  });

  it('renders badge, featured content and panel footer only when configured', () => {
    const bare = toMegaMenuItem(baseItem, strings);
    expect(bare.badge).toBeUndefined();
    expect(bare.featuredContent).toBeUndefined();
    expect(bare.panelFooter).toBeUndefined();

    const featuredOnly = toMegaMenuItem({ ...baseItem, featuredTitle: 'Only title' }, strings);
    expect(featuredOnly.featuredContent).toBeUndefined();

    const rich = toMegaMenuItem({
      ...baseItem,
      badgeText: 'New',
      featuredTitle: 'Featured',
      featuredDescription: 'Details',
      panelFooterText: 'Footer note',
    }, strings);
    expect(rich.badge).toBeDefined();
    expect(rich.featuredContent).toBeDefined();
    expect(rich.panelFooter).toBeDefined();
  });

  it('maps sub items and sections through the section-link renderer', () => {
    const item = toMegaMenuItem({
      ...baseItem,
      items: [{ key: 'sub', text: 'Sub item', href: 'https://contoso.sharepoint.com/sub' }],
      sections: [
        {
          key: 'section-1',
          title: 'Section',
          items: [{ key: 'section-link', text: 'Section link' }],
        },
      ],
    }, strings);

    expect(item.items).toHaveLength(1);
    expect(item.items?.[0].key).toBe('sub');
    expect(item.items?.[0].icon).toBeUndefined();
    expect(item.items?.[0].content).toBeDefined();

    expect(item.sections).toHaveLength(1);
    expect(item.sections?.[0].key).toBe('section-1');
    expect(item.sections?.[0].items?.[0].content).toBeDefined();
  });
});