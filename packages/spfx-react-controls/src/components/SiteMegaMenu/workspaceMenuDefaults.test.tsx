// Focused tests for the ported defaults/mapping behavior of
// workspaceMenuDefaults.tsx (copied from sharepoint-mega-menu@95de470e).
import { describe, expect, it } from 'vitest';
import {
  defaultWorkspaceMenuActions,
  defaultWorkspaceMenuConfig,
  normalizeWorkspaceMenuConfig,
  toMegaMenuItem,
} from './workspaceMenuDefaults';
import type { IWorkspaceMenuActionConfig } from './models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuItemConfig } from './models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuConfig } from './models/IWorkspaceMenuConfig';

const getActions = (config: IWorkspaceMenuConfig): IWorkspaceMenuActionConfig[] =>
  config.actions ?? [];

describe('defaultWorkspaceMenuActions', () => {
  it('returns the four built-in actions in the original order', () => {
    const actions = defaultWorkspaceMenuActions();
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
    const normalized = normalizeWorkspaceMenuConfig();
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
    expect(normalized.items).toEqual(defaultWorkspaceMenuConfig.items);
  });

  it('merges configured options over the defaults', () => {
    const normalized = normalizeWorkspaceMenuConfig({
      items: [],
      options: { panelWidth: 1000 },
    });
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
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [configured] });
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
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [configured] });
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
    const normalized = normalizeWorkspaceMenuConfig({ items: [], actions: [custom] });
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
    const item = toMegaMenuItem(baseItem);
    expect(item.key).toBe('docs');
    expect(item.text).toBe('Documents');
    expect(item.description).toBe('Team documents');
    expect(item.href).toBe('https://contoso.sharepoint.com/sites/docs');
    expect(item.overflowPriority).toBe(2);
    expect(item.icon).toBeDefined();
  });

  it('drops unsafe navigation targets', () => {
    const item = toMegaMenuItem({ ...baseItem, href: 'javascript:alert(1)' });
    expect(item.href).toBeUndefined();
  });

  it('renders badge, featured content and panel footer only when configured', () => {
    const bare = toMegaMenuItem(baseItem);
    expect(bare.badge).toBeUndefined();
    expect(bare.featuredContent).toBeUndefined();
    expect(bare.panelFooter).toBeUndefined();

    const featuredOnly = toMegaMenuItem({ ...baseItem, featuredTitle: 'Only title' });
    expect(featuredOnly.featuredContent).toBeUndefined();

    const rich = toMegaMenuItem({
      ...baseItem,
      badgeText: 'New',
      featuredTitle: 'Featured',
      featuredDescription: 'Details',
      panelFooterText: 'Footer note',
    });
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
    });

    expect(item.items).toHaveLength(1);
    expect(item.items?.[0].key).toBe('sub');
    expect(item.items?.[0].icon).toBeUndefined();
    expect(item.items?.[0].content).toBeDefined();

    expect(item.sections).toHaveLength(1);
    expect(item.sections?.[0].key).toBe('section-1');
    expect(item.sections?.[0].items?.[0].content).toBeDefined();
  });
});