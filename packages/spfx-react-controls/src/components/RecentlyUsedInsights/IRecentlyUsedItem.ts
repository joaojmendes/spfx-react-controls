export interface IRecentlyUsedItem {
  /** Unique identifier for the item. */
  id?: string;
  /** Display title shown in the card header. */
  title: string;
  /** Optional subtitle shown below the title. */
  subtitle?: string;
  /**
   * Icon URL, data-URI, or raw SVG string.
   * Falls back to a generic document icon when omitted.
   */
  iconUrl?: string;
  /** Optional semantic type (e.g. word, excel, spsite, pdf, image). */
  type?: string;
  /** Optional MIME type (e.g. application/pdf, image/png). */
  mediaType?: string;
  /** Optional resource type when provided by external sources. */
  resourceType?: string;
  /** Optional file name when title is not the file name. */
  fileName?: string;
  /** Optional Graph-style visualization payload for richer type detection. */
  resourceVisualization?: {
    type?: string;
    mediaType?: string;
    title?: string;
    containerWebUrl?: string;
    containerDisplayName?: string;
  };
  /** Optional Graph-style reference payload for richer type detection. */
  resourceReference?: {
    type?: string;
    webUrl?: string;
  };
  /**
   * URL to open when the item is clicked.
   * Used by the built-in click handler; ignored when `onItemClick` is provided.
   */
  url?: string;
  /**
   * ISO date-time string of when the item was last accessed.
   * Displayed as a formatted date below the subtitle when present.
   */
  lastAccessedDateTime?: string;
}
