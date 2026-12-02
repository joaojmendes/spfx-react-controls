/**
 * A single page of SharePoint lists, as returned by the SharePoint REST API.
 */
export interface IListPickerPage {
  /** Lists contained in this page, already mapped to picker options. */
  lists: IListPickerPageItem[];
  /**
   * `true` when the service reported that more results are available.
   *
   * SharePoint REST does not expose a `moreResultsAvailable` flag, so the data
   * hook derives this from the page size: a full page implies another page may
   * exist, a short page means the end was reached.
   */
  hasMore: boolean;
  /**
   * Number of raw list rows consumed by this page, **before** any row was
   * filtered out or de-duplicated.
   *
   * SharePoint paginates over the original row positions, so the next offset
   * must advance by this value — never by `lists.length`, which only counts the
   * rows that survived filtering.
   */
  consumedHits: number;
  /** Total number of lists reported by the service, when provided. */
  total?: number;
}

/**
 * Minimal, strongly typed projection of a SharePoint list row.
 */
export interface IListPickerPageItem {
  /** Stable SharePoint list id (GUID, lower-case, no braces). */
  id: string;
  /** List title. */
  title: string;
  /** SharePoint base template id. */
  baseTemplate: number;
  /** Number of items in the list, when requested. */
  itemCount?: number;
  /** ISO-8601 timestamp of the last item change, when available. */
  lastItemModifiedDate?: string;
}
