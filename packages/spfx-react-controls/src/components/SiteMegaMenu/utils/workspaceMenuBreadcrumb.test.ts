import { describe, expect, it } from 'vitest';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import {
  normalizeWorkspaceMenuHomeHref,
  resolveWorkspaceMenuBreadcrumb,
  resolveWorkspaceMenuSelectedKey,
  resolveTenantRootUrl,
} from './workspaceMenuBreadcrumb';

const menuItems: IWorkspaceMenuItemConfig[] = [
  {
    key: 'home',
    text: 'Home',
    href: '/sites/workspace/SitePages/Home.aspx',
  },
  {
    key: 'departments',
    text: 'Departments',
    items: [
      {
        key: 'all-departments',
        text: 'All departments',
        href: '/sites/workspace/departments',
      },
    ],
    sections: [
      {
        key: 'corporate-services',
        title: 'Corporate services',
        items: [
          {
            key: 'human-resources',
            text: 'Human Resources',
            href: 'https://contoso.sharepoint.com/sites/workspace/departments/hr.aspx',
          },
        ],
      },
    ],
  },
];

describe('workspace menu breadcrumb', () => {
  it('returns the selected top-level item', () => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, 'home')).toEqual([
      { key: 'home', label: 'Home', href: '/sites/workspace/SitePages/Home.aspx' },
    ]);
  });

  it('returns the parent and selected direct link', () => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, 'all-departments')).toEqual([
      { key: 'departments', label: 'Departments', href: undefined },
      { key: 'all-departments', label: 'All departments', href: '/sites/workspace/departments' },
    ]);
  });

  it('returns the parent and selected section link', () => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, 'human-resources')).toEqual([
      { key: 'departments', label: 'Departments', href: undefined },
      {
        key: 'human-resources',
        label: 'Human Resources',
        href: 'https://contoso.sharepoint.com/sites/workspace/departments/hr.aspx',
      },
    ]);
  });

  it.each([
    ['no selected key', undefined],
    ['an unknown selected key', 'unknown'],
  ])('returns no entries for %s', (_scenario, selectedKey) => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, selectedKey)).toEqual([]);
  });

  it.each([
    [
      'a top-level server-relative URL',
      'https://contoso.sharepoint.com/sites/workspace/SitePages/Home.aspx?source=navigation',
      'home',
    ],
    [
      'a nested path below a configured URL',
      'https://contoso.sharepoint.com/sites/workspace/departments/finance/default.aspx',
      'all-departments',
    ],
    [
      'a section link absolute URL',
      'https://contoso.sharepoint.com/sites/workspace/departments/hr.aspx',
      'human-resources',
    ],
  ])('resolves the selected key from %s', (_scenario, currentHref, expectedKey) => {
    expect(resolveWorkspaceMenuSelectedKey(menuItems, currentHref)).toBe(expectedKey);
  });

  it('does not match a URL from another SharePoint origin', () => {
    expect(resolveWorkspaceMenuSelectedKey(
      [{
        key: 'human-resources',
        text: 'Human Resources',
        href: 'https://contoso.sharepoint.com/sites/workspace/departments/hr.aspx',
      }],
      'https://fabrikam.sharepoint.com/sites/workspace/departments/hr.aspx',
    )).toBeUndefined();
  });

  it('resolves the root site from the current tenant origin', () => {
    expect(resolveTenantRootUrl(
      'https://spteck.sharepoint.com/sites/NewEmployeePreOnboarding/SitePages/Home.aspx',
    )).toBe('https://spteck.sharepoint.com/');
  });

  it('forces the Home menu item to use the tenant root URL', () => {
    expect(normalizeWorkspaceMenuHomeHref(menuItems, 'https://contoso.sharepoint.com/')[0]).toEqual({
      key: 'home',
      text: 'Home',
      href: 'https://contoso.sharepoint.com/',
    });
  });

  it('removes stale audience targeting from the Home menu item', () => {
    const items: IWorkspaceMenuItemConfig[] = [{
      key: 'home',
      text: 'Home',
      href: '/sites/workspace',
      audience: {
        group: {
          id: '11111111-1111-4111-8111-111111111111',
          displayName: 'Restricted users',
        },
      },
    }];

    expect(normalizeWorkspaceMenuHomeHref(items, 'https://contoso.sharepoint.com/')[0]).toEqual({
      key: 'home',
      text: 'Home',
      href: 'https://contoso.sharepoint.com/',
    });
  });

  it('shows the actual current site when it is not configured in the menu', () => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, undefined, {
      homeUrl: 'https://contoso.sharepoint.com/',
      homeLabel: 'Home',
      currentHref: 'https://contoso.sharepoint.com/sites/NewEmployeePreOnboarding',
      entries: [{
        key: 'current-site',
        label: 'New Employee Pre-Onboarding',
        href: 'https://contoso.sharepoint.com/sites/NewEmployeePreOnboarding',
      }],
    })).toEqual([
      {
        key: 'tenant-root-home',
        label: 'Home',
        href: 'https://contoso.sharepoint.com/',
      },
      {
        key: 'current-site',
        label: 'New Employee Pre-Onboarding',
        href: 'https://contoso.sharepoint.com/sites/NewEmployeePreOnboarding',
      },
    ]);
  });

  it('appends the current page below the closest configured menu destination', () => {
    expect(resolveWorkspaceMenuBreadcrumb(menuItems, 'all-departments', {
      homeUrl: 'https://contoso.sharepoint.com/',
      homeLabel: 'Home',
      currentHref: 'https://contoso.sharepoint.com/sites/workspace/departments/finance/default.aspx',
      entries: [
        {
          key: 'current-site',
          label: 'Workspace',
          href: 'https://contoso.sharepoint.com/sites/workspace',
        },
        {
          key: 'current-page',
          label: 'Finance',
          href: 'https://contoso.sharepoint.com/sites/workspace/departments/finance/default.aspx',
        },
      ],
    })).toEqual([
      {
        key: 'tenant-root-home',
        label: 'Home',
        href: 'https://contoso.sharepoint.com/',
      },
      { key: 'departments', label: 'Departments', href: undefined },
      {
        key: 'all-departments',
        label: 'All departments',
        href: '/sites/workspace/departments',
      },
      {
        key: 'current-page',
        label: 'Finance',
        href: 'https://contoso.sharepoint.com/sites/workspace/departments/finance/default.aspx',
      },
    ]);
  });

  it('shows Home only at the tenant root', () => {
    const items = normalizeWorkspaceMenuHomeHref(menuItems, 'https://contoso.sharepoint.com/');
    expect(resolveWorkspaceMenuBreadcrumb(items, 'home', {
      homeUrl: 'https://contoso.sharepoint.com/',
      homeLabel: 'Home',
      currentHref: 'https://contoso.sharepoint.com/',
      entries: [],
    })).toEqual([{
      key: 'tenant-root-home',
      label: 'Home',
      href: 'https://contoso.sharepoint.com/',
    }]);
  });
});
