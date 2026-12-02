import { INewsFeedItem } from '../NewsFeed/INewsFeedProps';

export interface INewsTrendingFeedProps {
  /** List of news items to display */
  items: INewsFeedItem[];

  /** Widget title (default: "Trending News") */
  title?: string;

  /** Size of the thumbnail square in px (default: 64) */
  imageSize?: number;

  /** Limit how many items are shown (default: show all) */
  maxItems?: number;

  /** Called when the "view all" arrow button is clicked */
  onViewAll?: () => void;

  /** Locale for date formatting (default: browser locale) */
  locale?: string;

  /** IANA time-zone identifier for date formatting (default: browser TZ) */
  timeZone?: string;

  /** Optional CSS class applied to the root card */
  className?: string;

  /** Fixed height for the scrollable list area (e.g. 400 or "50vh").
   *  When set the list scrolls vertically when items overflow.
   *  Omit to let the card grow to fit all items. */
  height?: number | string;
}
