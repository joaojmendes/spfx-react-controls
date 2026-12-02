import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { IEventItem } from '../../models/IEventItem';

/**
 * A single event feed item — extends the shared `IEventItem` data model
 * with the fields required by the feed itself.
 */
export interface IEventFeedItem extends IEventItem {
  /** Unique key used as React key and for drag-and-drop identification */
  id: string;
  /** Optional URL to navigate to when the card is clicked */
  linkUrl?: string;
}

/**
 * Available layout variants for the EventFeed control.
 *
 * - `grid`       — Responsive CSS grid of EventCards (3 → 2 → 1 columns).
 * - `list`       — Vertical list of compact event cards.
 * - `filmstrip`  — Horizontally scrollable strip of EventCards.
 * - `marquee`    — Auto-scrolling strip of event cards.
 * - `carousel`   — Embla carousel of full EventCards.
 * - `feature`    — Alternating rows: EventBigCard + 2 EventCards, then 2 EventCards + EventBigCard.
 * - `masonry`    — CSS-columns masonry grid; cards render at natural height.
 * - `agenda`     — Chronological groups by calendar day with branded date headers.
 * - `minilist`   — Compact vertical list using EventMiniCard (brand-colour panel + date badge).
 */
export type EventFeedLayout =
  | 'grid'
  | 'list'
  | 'filmstrip'
  | 'marquee'
  | 'carousel'
  | 'feature'
  | 'masonry'
  | 'agenda'
  | 'minilist';

/** Props forwarded to every EventFeed layout component */
export interface IEventFeedLayoutProps {
  items: IEventFeedItem[];
  containerWidth: number;
  locale?: string;
  timeZone?: string;
  marqueeDirection?: 'vertical' | 'horizontal';
  height?: number | string;
  headlineLines?: number;
  descriptionLines?: number;
  showDescription?: boolean;
  showMeta?: boolean;
  showLocation?: boolean;
  showOrganizer?: boolean;
  showAttendees?: boolean;
  showStatus?: boolean;
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;
  draggable?: boolean;
}

export interface IEventFeedProps extends IBaseProps {
  /** Collection of event items to display */
  items: IEventFeedItem[];

  /**
   * Visual layout variant.
   * @default 'grid'
   */
  layout?: EventFeedLayout;

  /**
   * Scroll direction for the `marquee` layout.
   * - `'vertical'`   — items scroll upward (default)
   * - `'horizontal'` — items scroll sideways using `EventCard`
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
   * a scroll region so any number of items can be reached by scrolling.
   *
   * Accepts any valid CSS length (`'400px'`, `'60vh'`, `500`, …).
   */
  height?: number | string;

  /** Max number of lines for the headline in each card. Overrides the layout default. */
  headlineLines?: number;

  /** Max number of lines for the description in each card. Overrides the layout default. */
  descriptionLines?: number;

  /** Show the description text on each card. @default true */
  showDescription?: boolean;

  /** Show the event meta row (date/time, location, organizer). @default true */
  showMeta?: boolean;

  /** Show the location row in the meta. @default true */
  showLocation?: boolean;

  /** Show the organizer in the meta. @default true */
  showOrganizer?: boolean;

  /** Show the attendees count in the meta. @default true */
  showAttendees?: boolean;

  /** Show the status badge. @default true */
  showStatus?: boolean;

  /** Custom click handler forwarded to every card. */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /**
   * Enable drag-and-drop reordering of cards.
   * Supported layouts: `grid`, `list`, `masonry`, `feature`.
   * @default false
   */
  draggable?: boolean;

  /**
   * Called after the user drops a card into a new position.
   * Receives the full re-ordered items array.
   */
  onItemsReorder?: (reorderedItems: IEventFeedItem[]) => void;
}
