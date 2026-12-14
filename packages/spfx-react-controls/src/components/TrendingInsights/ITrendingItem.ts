export interface ITrendingItem {
  id?: string;
  /** Primary title of the document or resource */
  title: string;
  /** Document type label, e.g. "xlsx", "docx", "Site" */
  type?: string;
  /** Container name, site name, or any secondary label */
  containerName?: string;
  /** URL to a file-type icon, data-URI, or raw SVG string */
  iconUrl?: string;
  /** URL opened when the card is clicked */
  url?: string;
  /** Trending weight/score — higher means more trending */
  weight?: number;
}
