/**
 * A single page of people search results, as returned by the Microsoft Graph
 * Search API (`POST /v1.0/search/query`, `entityTypes: ["person"]`).
 */
export interface IPeopleSearchPage {
  /** People contained in this page, already mapped to picker options. */
  people: IPeopleSearchPageItem[];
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
   * `from` offset must advance by this value — never by `people.length`, which
   * only counts the hits that survived filtering.
   */
  consumedHits: number;
  /** Total number of matches reported by the Search API, when provided. */
  total?: number;
}

/**
 * Minimal, strongly typed projection of a Graph `person` search hit.
 */
export interface IPeopleSearchPageItem {
  /** Stable Microsoft Graph object id of the person. */
  id: string;
  /** Person display name. */
  displayName: string;
  /** Primary e-mail address, when Graph returns one. */
  mail?: string;
  /** User principal name, when available. */
  userPrincipalName?: string;
  /** Job title / role. */
  jobTitle?: string;
  /** Department the person belongs to. */
  department?: string;
  /** Optional profile URL. */
  webUrl?: string;
  /** Optional profile photo URL (e.g. SharePoint `userphoto.aspx`). */
  imageUrl?: string;
}
