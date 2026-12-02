import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { INewsItem } from '../../models/INewsItem';

/**
 * A single news feed item — extends the shared `INewsItem` data model
 * with the fields required by the feed itself.
 */
export interface INewsFeedItem extends INewsItem {
  /** Unique key used as React key and for identification */
  id: string;
  /** Optional URL to navigate to when the card is clicked */
  linkUrl?: string;
}

/**
 * Available layout variants for the NewsFeed control.
 *
 * - `grid`       — Responsive CSS grid of cards (3 → 2 → 1 columns).
 * - `list`       — Vertical list of compact cards.
 * - `filmstrip`  — Horizontally scrollable strip of cards.
 * - `marquee`    — Auto-scrolling vertical marquee of compact cards.
 * - `carousel`   — Embla carousel of full cards.
 * - `mosaic`     — 2×2 grid of NewsCards left + 2 BigCards stacked right.
 * - `feature`    — Alternating rows: BigCard + 2 NewsCards, then 2 NewsCards + BigCard.
 * - `masonry`    — CSS-columns masonry grid; cards render at natural height with no gaps.
 * - `trending`   — NewsTrendingFeed widget: titled card with ranked compact items and dividers.
 */
export type NewsFeedLayout =
  | 'grid'
  | 'list'
  | 'filmstrip'
  | 'marquee'
  | 'carousel'
  | 'mosaic'
  | 'feature'
  | 'masonry'
  | 'trending';

/** Props forwarded to every NewsFeed layout component */
export interface INewsFeedLayoutProps {
  items: INewsFeedItem[];
  containerWidth: number;
  locale?: string;
  timeZone?: string;
  marqueeDirection?: 'vertical' | 'horizontal';
  height?: number | string;
  headlineLines?: number;
  bodyLines?: number;
  /** Hide body text. Defaults to `true` (shown). Pass `false` to hide. */
  showBodyText?: boolean;

  /** Hide author and date in the meta row. Defaults to `true` (shown). */
  showAuthorDate?: boolean;

  /** Hide view / like stats in the meta row. Defaults to `true` (shown). */
  showStats?: boolean;

  /** Show the comments count on every card. @default true */
  showComments?: boolean;

  /** Show a share icon-button on every card. @default false */
  showShare?: boolean;

  /** Called when the user clicks a card's share button. Receives the card's item. */
  onShare?: (item: INewsItem) => void;

  /** Custom click handler forwarded to every card. */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /** Show a settings gear button on every card allowing per-card display customisation. */
  showCardSettings?: boolean;
  /** When true, each card renders a drag handle and the layout is sortable. */
  draggable?: boolean;
}

export interface INewsFeedProps extends IBaseProps {
  /** Collection of news items to display */
  items: INewsFeedItem[];

  /**
   * Visual layout variant.
   * @default 'grid'
   */
  layout?: NewsFeedLayout;

  /**
   * Scroll direction for the `marquee` layout.
   * - `'vertical'`   — items scroll upward (default)
   * - `'horizontal'` — items scroll sideways using `NewsCard`
   * @default 'vertical'
   */
  marqueeDirection?: 'vertical' | 'horizontal';

  /**
   * Locale string used for date formatting (e.g. `'en-US'`, `'pt-PT'`).
   * @default navigator.language
   */
  locale?: string;

  /**
   * IANA time-zone identifier used for date formatting.
   * @default system time zone
   */
  timeZone?: string;

  /**
   * Fixed height for the feed container. When provided the container becomes
   * a scroll region (`overflow-y: auto`) so any number of items can be reached
   * by scrolling without expanding the page.
   *
   * Accepts any valid CSS length (`'400px'`, `'60vh'`, `500`, …).
   */
  height?: number | string;

  /** Max number of lines for the headline in each card. Overrides the layout default. */
  headlineLines?: number;

  /** Max number of lines for the body text in each card. Overrides the layout default. */
  bodyLines?: number;

  /**
   * Show a settings gear button on every card, allowing per-card display customisation.
   * @default false
   */
  showCardSettings?: boolean;

  /** Hide body text. Defaults to `true` (shown). Pass `false` to hide. */
  showBodyText?: boolean;

  /** Hide author and date in the meta row. Defaults to `true` (shown). */
  showAuthorDate?: boolean;

  /** Hide view / like stats in the meta row. Defaults to `true` (shown). */
  showStats?: boolean;

  /** Show the comments count on every card. @default true */
  showComments?: boolean;

  /** Show a share icon-button on every card. @default false */
  showShare?: boolean;

  /** Called when the user clicks a card's share button. Receives the card's item. */
  onShare?: (item: INewsItem) => void;

  /** Custom click handler forwarded to every card. */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /**
   * Enable drag-and-drop reordering of cards.
   * Supported layouts: `grid`, `list`, `masonry`, `feature`.
   * Has no effect on `marquee`, `filmstrip`, `carousel`, and `trending`.
   * @default false
   */
  draggable?: boolean;

  /**
   * Called after the user drops a card into a new position.
   * Receives the full re-ordered items array so the parent can persist the new order.
   */
  onItemsReorder?: (reorderedItems: INewsFeedItem[]) => void;
}
