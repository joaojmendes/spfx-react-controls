/**
 * A single page of site search results, as returned by the Graph Search API.
 */
export interface ISiteSearchPage {
  /** Sites contained in this page, already mapped to picker options. */
  sites: ISiteSearchPageItem[];
  /**
   * `true` when the Search API reported that more results are available
   * (`hitsContainers[0].moreResultsAvailable`).
   */
  hasMore: boolean;
  /**
   * Number of raw Graph hits consumed by this page, **before** any hit was
   * filtered out or de-duplicated.
   *
   * Microsoft Graph paginates over the original hit positions, so the next
   * `from` offset must advance by this value — never by `sites.length`, which
   * only counts the hits that survived filtering.
   */
  consumedHits: number;
  /** Total number of matches reported by the Search API, when provided. */
  total?: number;
}

/**
 * Minimal, strongly typed projection of a Graph `site` search hit.
 */
export interface ISiteSearchPageItem {
  /** Stable Microsoft Graph site id. */
  id: string;
  /** Site display name. */
  displayName: string;
  /** Absolute site URL. */
  webUrl: string;
  /** Optional site description. */
  description?: string;
}
