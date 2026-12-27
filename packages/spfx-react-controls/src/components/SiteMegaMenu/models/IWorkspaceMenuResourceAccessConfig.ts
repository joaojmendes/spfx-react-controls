import type { WorkspaceMenuResourceType } from './WorkspaceMenuResourceType';

export interface IWorkspaceMenuResourceAccessConfig {
  /** Resource type evaluated with the signed-in user's SharePoint permissions. */
  type: WorkspaceMenuResourceType;
  /** Absolute site/web URL that contains the resource. */
  siteUrl: string;
  /** Stable SharePoint list/library GUID for list, library, page, and listItem resources. */
  listId?: string;
  /** SharePoint list item ID for page and listItem resources. */
  itemId?: number;
  /** Server-relative URL for file and folder resources. */
  serverRelativeUrl?: string;
  /** Absolute navigation target used by automatic exact-object resolution. */
  targetUrl?: string;
  /**
   * Reuse the parent result only when inheritance is explicitly guaranteed by configuration.
   * This is never inferred because SharePoint descendants can have unique permissions.
   */
  inheritFromParent?: boolean;
}
