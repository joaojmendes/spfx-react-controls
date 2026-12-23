/**
 * Storage key of a shared theme document (doc §14.6). Themes are scoped per
 * application — unlike layout documents there is no pageId. The key is
 * opaque to the provider; the SharePoint adapter maps it to
 * `SPTECKAppConfigurations/<applicationId>/theme.json`.
 */
export interface IThemeDocumentKey {
  /** Stable id of the hosting SPA/web part application. */
  applicationId: string;
}