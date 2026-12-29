// SM5-R storage-target contract (internal). Resolved description of where a
// SiteMegaMenu instance persists its configuration: the storage web URL, the
// hidden document library name, the configuration file name and a stable
// scope-specific identity key used to isolate caches and async state.
import type { SiteMegaMenuScope } from './SiteMegaMenuScope';

export interface IWorkspaceMenuStorageTarget {
  /** Configuration scope this target was resolved for. */
  scope: SiteMegaMenuScope;
  /**
   * Absolute URL of the web that hosts the storage library: the tenant App
   * Catalog for 'tenant', `context.pageContext.web.absoluteUrl` otherwise.
   */
  storageWebUrl: string;
  /** Hidden document library name ("SharePoint Mega Menu"). */
  libraryName: string;
  /** Configuration file name inside the library. */
  fileName: string;
  /**
   * Stable identity for cache and authorization-state isolation:
   * `{scope}|{storageWebUrl}|{fileName}` (lowercased).
   */
  identityKey: string;
}