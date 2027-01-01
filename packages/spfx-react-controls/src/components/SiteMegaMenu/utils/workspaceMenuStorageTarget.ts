// SM5-R configuration scope storage-target resolver (new contract, no source
// counterpart). Determines where a SiteMegaMenu instance persists its
// configuration for each scope, reusing the same hidden library and file
// naming the tenant customizer used:
// - tenant: the tenant App Catalog web + sharePointMegaMenu.json (original).
// - site: the current site web + sharePointMegaMenu.json.
// - local: the current site web +
//    sharePointMegaMenu-{componentId}-{configurationId}.json, where the
//    component ID comes from the SPFx manifest and the configuration ID is
//    consumer-provided and validated to be a safe filename segment.
// The resolver never issues requests; the caller supplies the active tenant
// App Catalog URL (discovered/cached/fallback) for the tenant scope.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { SHAREPOINT_MEGA_MENU_FOLDER_NAME } from '../SiteMegaMenu.constants';
import type { IWorkspaceMenuLocalScopeIdentityResult } from '../models/IWorkspaceMenuLocalScopeIdentityResult';
import type { IWorkspaceMenuStorageTarget } from '../models/IWorkspaceMenuStorageTarget';
import type { SiteMegaMenuScope } from '../models/SiteMegaMenuScope';

export const TENANT_CONFIGURATION_FILE_NAME = 'sharePointMegaMenu.json';

// Safe filename segment: starts and ends with an alphanumeric character and
// may contain only letters, digits, dots, underscores and hyphens in between.
// Path separators, whitespace, encoded characters and leading dots (including
// '..' traversal) are rejected; 64 characters is a conservative segment cap.
const FILENAME_SEGMENT_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9._-]{0,62}[A-Za-z0-9])?$/;

export const isValidConfigurationId = (configurationId: string | undefined): boolean =>
  typeof configurationId === 'string' && FILENAME_SEGMENT_PATTERN.test(configurationId);

// The SPFx component (web part) identity is the manifest component ID. It is
// read defensively because BaseComponentContext does not declare `manifest`
// (only WebPartControl contexts do); hosts without one cannot resolve a local
// scope file name.
const resolveComponentId = (context: BaseComponentContext): string | undefined => {
  const manifestId = (context as { manifest?: { id?: unknown } }).manifest?.id;
  return typeof manifestId === 'string' && FILENAME_SEGMENT_PATTERN.test(manifestId.trim())
    ? manifestId.trim()
    : undefined;
};

export const buildLocalConfigurationFileName = (
  componentId: string,
  configurationId: string,
): string => `sharePointMegaMenu-${componentId}-${configurationId}.json`;

/**
 * Resolves the local-scope identity (manifest component ID + validated
 * configurationId) into the storage file name. Pure: never issues requests.
 */
export const resolveWorkspaceMenuLocalScopeIdentity = (
  context: BaseComponentContext,
  configurationId: string | undefined,
): IWorkspaceMenuLocalScopeIdentityResult => {
  const trimmedConfigurationId = configurationId?.trim();
  if (!trimmedConfigurationId) {
    return { valid: false, error: 'configuration-id-missing' };
  }

  if (!isValidConfigurationId(trimmedConfigurationId)) {
    return { valid: false, error: 'configuration-id-invalid' };
  }

  const componentId = resolveComponentId(context);
  if (!componentId) {
    return { valid: false, error: 'component-id-unavailable' };
  }

  return {
    valid: true,
    componentId,
    configurationId: trimmedConfigurationId,
    fileName: buildLocalConfigurationFileName(componentId, trimmedConfigurationId),
  };
};

/**
 * Resolves the full storage target for a scope. `tenantWebUrl` is the active
 * tenant App Catalog URL and is only used for the tenant scope; site and local
 * scopes always store on the current site web. Throws when the local scope
 * identity cannot be resolved (callers validate first via
 * `resolveWorkspaceMenuLocalScopeIdentity`).
 */
export const resolveWorkspaceMenuStorageTarget = ({
  context,
  scope = 'tenant',
  configurationId,
  tenantWebUrl,
}: {
  context: BaseComponentContext;
  scope?: SiteMegaMenuScope;
  configurationId?: string;
  tenantWebUrl: string;
}): IWorkspaceMenuStorageTarget => {
  const scopeValue: SiteMegaMenuScope = scope ?? 'tenant';
  const storageWebUrl = scopeValue === 'tenant'
    ? tenantWebUrl
    : context.pageContext.web.absoluteUrl;
  const fileName = scopeValue === 'local'
    ? (() => {
      const identity = resolveWorkspaceMenuLocalScopeIdentity(context, configurationId);
      if (!identity.valid) {
        throw new Error(
          `The local configuration scope could not be resolved (${identity.error}); no storage request was made.`,
        );
      }
      return identity.fileName;
    })()
    : TENANT_CONFIGURATION_FILE_NAME;

  return {
    scope: scopeValue,
    storageWebUrl,
    libraryName: SHAREPOINT_MEGA_MENU_FOLDER_NAME,
    fileName,
    identityKey: `${scopeValue}|${storageWebUrl.toLocaleLowerCase()}|${fileName.toLocaleLowerCase()}`,
  };
};