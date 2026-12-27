import { describe, expect, it } from 'vitest';
import {
  createPersistedWorkspaceMenuBrand,
  DEFAULT_WORKSPACE_MENU_BRAND_ICON,
  resolveDefaultWorkspaceMenuTitle,
  resolveWorkspaceMenuBrand,
} from './workspaceMenuBrandResolver';

describe('workspace menu brand', () => {
  it('uses the extension title before the current site title', () => {
    expect(resolveDefaultWorkspaceMenuTitle('  Tenant workspace  ', 'Current site')).toBe('Tenant workspace');
  });

  it('uses the current site title when the extension title is empty', () => {
    expect(resolveDefaultWorkspaceMenuTitle('  ', '  Current site  ')).toBe('Current site');
  });

  it('uses the configured title and icon', () => {
    expect(resolveWorkspaceMenuBrand({
      title: 'People portal',
      icon: 'fluent:people-24-regular',
    }, 'Current site')).toEqual({
      title: 'People portal',
      icon: 'fluent:people-24-regular',
      image: undefined,
    });
  });

  it('uses the default title and icon when no brand is configured', () => {
    expect(resolveWorkspaceMenuBrand(undefined, 'Current site')).toEqual({
      title: 'Current site',
      icon: DEFAULT_WORKSPACE_MENU_BRAND_ICON,
      image: undefined,
    });
  });

  it('uses the current site image when no image or icon is configured', () => {
    expect(resolveWorkspaceMenuBrand(undefined, 'Current site', '  /sites/hr/site-logo.png  ')).toEqual({
      title: 'Current site',
      icon: DEFAULT_WORKSPACE_MENU_BRAND_ICON,
      image: {
        url: '/sites/hr/site-logo.png',
        altText: '',
      },
    });
  });

  it('uses a configured icon instead of the current site image', () => {
    expect(resolveWorkspaceMenuBrand({
      icon: 'fluent:people-24-regular',
    }, 'Current site', '/sites/hr/site-logo.png')).toEqual({
      title: 'Current site',
      icon: 'fluent:people-24-regular',
      image: undefined,
    });
  });

  it('prefers a configured image while retaining the icon fallback', () => {
    const image = {
      url: '/sites/hr/SiteAssets/hr-logo.png',
      name: 'hr-logo.png',
      altText: 'HR',
    };

    expect(resolveWorkspaceMenuBrand({ image }, 'Current site', '/sites/hr/site-logo.png')).toEqual({
      title: 'Current site',
      icon: DEFAULT_WORKSPACE_MENU_BRAND_ICON,
      image,
    });
  });

  it('persists the effective site title and image for use across sites', () => {
    expect(createPersistedWorkspaceMenuBrand(
      undefined,
      'Human Resources',
      '/sites/hr/site-logo.png',
    )).toEqual({
      title: 'Human Resources',
      image: {
        url: '/sites/hr/site-logo.png',
        altText: '',
      },
    });
  });

  it('preserves a configured identity instead of applying another site default', () => {
    expect(createPersistedWorkspaceMenuBrand({
      title: 'Global workspace',
      icon: 'fluent:globe-24-regular',
    }, 'Finance', '/sites/finance/site-logo.png')).toEqual({
      title: 'Global workspace',
      icon: 'fluent:globe-24-regular',
    });
  });

  it('persists a valid custom background color with the resolved identity', () => {
    expect(createPersistedWorkspaceMenuBrand({
      title: 'Global workspace',
      icon: 'fluent:globe-24-regular',
      backgroundColor: '#0F6CBD',
    }, 'Finance')).toEqual({
      title: 'Global workspace',
      icon: 'fluent:globe-24-regular',
      backgroundColor: '#0f6cbd',
    });
  });

  it('does not persist an invalid or transparent background color', () => {
    expect(createPersistedWorkspaceMenuBrand({
      title: 'Global workspace',
      backgroundColor: '#0F6CBD80',
    }, 'Finance')).toEqual({
      title: 'Global workspace',
      icon: DEFAULT_WORKSPACE_MENU_BRAND_ICON,
    });
  });
});
