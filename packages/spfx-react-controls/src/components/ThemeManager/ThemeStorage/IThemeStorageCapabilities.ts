/**
 * Effective permissions of the current user for a theme document
 * (doc §9/§14.6). SharePoint must enforce all write permissions on every
 * request; these flags are advisory for UX only (e.g. hiding edit chrome
 * from Visitors).
 */
export interface IThemeStorageCapabilities {
  /** The document (or its container) can be read. */
  canRead: boolean;
  /** An existing document can be updated. */
  canEdit: boolean;
  /** A new document can be created when absent. */
  canCreate: boolean;
  /** The storage container/library itself can be provisioned. */
  canProvision: boolean;
}