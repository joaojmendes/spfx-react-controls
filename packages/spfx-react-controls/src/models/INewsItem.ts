/**
 * INewsItem
 *
 * Shared data shape for all News card controls (NewsCard, NewsCardCompact, NewsBigCard).
 * Contains only content / display data — no layout, behaviour, or styling props.
 */
export interface INewsItem {
  /** Optional unique identifier — used internally to key per-card Jotai settings atoms */
  id?: string;

  /** Main card headline */
  headline: string;

  /** Category / section label shown above the headline (e.g. "NEWS") */
  category?: string;

  /** Short description / body text */
  bodyText?: string;

  /** Author display name */
  author?: string;

  /** Published date — ISO string, formatted string, or Date object */
  date?: string | Date;

  /** Image URL */
  imageUrl?: string;

  /** Number of views (shown near meta section when provided) */
  views?: number;

  /** Number of likes (shown near meta section when provided) */
  likes?: number;

  /** Number of comments (shown near meta section when provided) */
  comments?: number;
}
