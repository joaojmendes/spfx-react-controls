/**
 * A single page of SharePoint folders, as returned by the SharePoint REST API.
 */
export interface IFolderPickerPage {
  /** Folders contained in this page, already mapped to picker options. */
  folders: IFolderPickerPageItem[];
  /**
   * `true` when the service reported that more results are available.
   *
   * SharePoint REST does not expose a `moreResultsAvailable` flag, so the data
   * hook derives this from the page size: a full page implies another page may
   * exist, a short page means the end was reached.
   */
  hasMore: boolean;
  /**
   * Number of raw folder rows consumed by this page, **before** any row was
   * filtered out or de-duplicated.
   *
   * SharePoint paginates over the original row positions, so the next offset
   * must advance by this value — never by `folders.length`, which only counts
   * the rows that survived filtering.
   */
  consumedHits: number;
  /** Total number of folders reported by the service, when provided. */
  total?: number;
}

/**
 * Minimal, strongly typed projection of a SharePoint folder row.
 */
export interface IFolderPickerPageItem {
  /** Stable identifier — the folder's server-relative URL. */
  id: string;
  /** Folder name (last segment of the server-relative URL). */
  name: string;
  /** Server-relative URL of the folder. */
  serverRelativeUrl: string;
  /** Absolute URL of the folder, when it could be resolved. */
  absoluteUrl?: string;
  /** Number of direct children (files + folders), when reported. */
  itemCount?: number;
  /** ISO-8601 timestamp of the last change, when reported. */
  timeLastModified?: string;
  /** `true` when the folder has sub-folders. */
  hasSubFolders?: boolean;
}

/**
 * PnP-compatible shape of a SharePoint folder.
 *
 * Mirrors `IFolder` from `@pnp/spfx-controls-react` so hosts migrating from
 * that package can keep their `onSelect` handlers unchanged.
 */
export interface IFolderPickerFolder {
  /** Folder name. */
  Name: string;
  /** Server-relative URL of the folder. */
  ServerRelativeUrl: string;
}
