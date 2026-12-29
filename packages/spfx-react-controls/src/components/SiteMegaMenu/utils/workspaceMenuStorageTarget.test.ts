// @vitest-environment happy-dom

// SM5-R unit tests for the configuration scope storage-target resolver and
// the site/local effective-permissions helper. Pure functions only; no SPFx
// requests.
import { describe, expect, it } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import {
  buildLocalConfigurationFileName,
  isValidConfigurationId,
  resolveWorkspaceMenuLocalScopeIdentity,
  resolveWorkspaceMenuStorageTarget,
  TENANT_CONFIGURATION_FILE_NAME,
} from './workspaceMenuStorageTarget';
import { hasWebManagePermissions } from './workspaceMenuSitePermissions';

const SITE_URL = 'https://contoso.sharepoint.com/sites/project';
const APP_CATALOG_URL = 'https://contoso.sharepoint.com/sites/appcatalog';
const COMPONENT_ID = '22222222-2222-2222-2222-222222222222';

const createContext = (manifestId?: string): BaseComponentContext => ({
  pageContext: {
    site: { absoluteUrl: SITE_URL },
    web: { absoluteUrl: SITE_URL },
  },
  ...(manifestId === undefined ? {} : { manifest: { id: manifestId } }),
} as unknown as BaseComponentContext);

describe('resolveWorkspaceMenuLocalScopeIdentity', () => {
  it('reports a missing configurationId before touching the manifest', () => {
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext(COMPONENT_ID), undefined))
      .toEqual({ valid: false, error: 'configuration-id-missing' });
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext(COMPONENT_ID), '   '))
      .toEqual({ valid: false, error: 'configuration-id-missing' });
  });

  it.each([
    '../evil',
    'has space',
    'a/b',
    'a\\b',
    '.hidden',
    '-leading',
    'trailing-',
    'a'.repeat(65),
    'semi;colon',
    'quéry',
  ])('rejects the unsafe configurationId %p', (configurationId) => {
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext(COMPONENT_ID), configurationId))
      .toEqual({ valid: false, error: 'configuration-id-invalid' });
  });

  it('reports an unavailable manifest component ID for a valid configurationId', () => {
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext(), 'header'))
      .toEqual({ valid: false, error: 'component-id-unavailable' });
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext('   '), 'header'))
      .toEqual({ valid: false, error: 'component-id-unavailable' });
  });

  it('resolves the combined component/configuration file name', () => {
    expect(resolveWorkspaceMenuLocalScopeIdentity(createContext(COMPONENT_ID), 'header'))
      .toEqual({
        valid: true,
        componentId: COMPONENT_ID,
        configurationId: 'header',
        fileName: `sharePointMegaMenu-${COMPONENT_ID}-header.json`,
      });
    // Different configuration IDs and component IDs stay independent.
    expect(buildLocalConfigurationFileName(COMPONENT_ID, 'footer'))
      .toBe(`sharePointMegaMenu-${COMPONENT_ID}-footer.json`);
    expect(buildLocalConfigurationFileName('33333333-3333-3333-3333-333333333333', 'header'))
      .toBe('sharePointMegaMenu-33333333-3333-3333-3333-333333333333-header.json');
  });

  it('accepts the documented safe segment charset', () => {
    expect(isValidConfigurationId('header')).toBe(true);
    expect(isValidConfigurationId('main_header.v2')).toBe(true);
    expect(isValidConfigurationId('A1')).toBe(true);
    expect(isValidConfigurationId('a'.repeat(64))).toBe(true);
  });
});

describe('resolveWorkspaceMenuStorageTarget', () => {
  it('defaults to the tenant scope with the App Catalog web and original file name', () => {
    const target = resolveWorkspaceMenuStorageTarget({
      context: createContext(COMPONENT_ID),
      tenantWebUrl: APP_CATALOG_URL,
    });
    expect(target).toEqual({
      scope: 'tenant',
      storageWebUrl: APP_CATALOG_URL,
      libraryName: 'SharePoint Mega Menu',
      fileName: TENANT_CONFIGURATION_FILE_NAME,
      identityKey: `tenant|${APP_CATALOG_URL.toLocaleLowerCase()}|sharepointmegamenu.json`,
    });
  });

  it('stores the site scope on the current site web', () => {
    const target = resolveWorkspaceMenuStorageTarget({
      context: createContext(COMPONENT_ID),
      scope: 'site',
      tenantWebUrl: APP_CATALOG_URL,
    });
    expect(target.storageWebUrl).toBe(SITE_URL);
    expect(target.fileName).toBe('sharePointMegaMenu.json');
    expect(target.identityKey).toBe(`site|${SITE_URL.toLocaleLowerCase()}|sharepointmegamenu.json`);
  });

  it('stores the local scope on the current site web with the combined file name', () => {
    const target = resolveWorkspaceMenuStorageTarget({
      context: createContext(COMPONENT_ID),
      scope: 'local',
      configurationId: 'header',
      tenantWebUrl: APP_CATALOG_URL,
    });
    expect(target.storageWebUrl).toBe(SITE_URL);
    expect(target.fileName).toBe(`sharePointMegaMenu-${COMPONENT_ID}-header.json`);
    expect(target.identityKey)
      .toBe(`local|${SITE_URL.toLocaleLowerCase()}|sharepointmegamenu-${COMPONENT_ID}-header.json`);
  });

  it('throws for an unresolvable local identity so no storage request can be made', () => {
    expect(() => resolveWorkspaceMenuStorageTarget({
      context: createContext(COMPONENT_ID),
      scope: 'local',
      tenantWebUrl: APP_CATALOG_URL,
    })).toThrow(/configuration-id-missing/);
    expect(() => resolveWorkspaceMenuStorageTarget({
      context: createContext(COMPONENT_ID),
      scope: 'local',
      configurationId: '../evil',
      tenantWebUrl: APP_CATALOG_URL,
    })).toThrow(/configuration-id-invalid/);
  });
});

describe('hasWebManagePermissions', () => {
  // PermissionKind ManageWeb (31) is bit 30 of the Low word (bits 0-31);
  // ManageLists (12, bit 11) is NOT an independent grant.
  it('grants for ManageWeb on the current web', () => {
    expect(hasWebManagePermissions({ EffectiveBasePermissions: { Low: String(2 ** 30) } })).toBe(true);
    expect(hasWebManagePermissions({ EffectiveBasePermissions: { High: String(2 ** 30) } })).toBe(false);
  });

  it('fails closed for missing, unrelated or ManageLists-only permissions', () => {
    expect(hasWebManagePermissions(undefined)).toBe(false);
    expect(hasWebManagePermissions({})).toBe(false);
    expect(hasWebManagePermissions({ EffectiveBasePermissions: {} })).toBe(false);
    expect(hasWebManagePermissions({ EffectiveBasePermissions: { Low: String(2 ** 0) } })).toBe(false);
    expect(hasWebManagePermissions({ EffectiveBasePermissions: { Low: String(2 ** 11) } })).toBe(false);
  });
});