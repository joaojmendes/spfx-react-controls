import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { INewsItem } from '../../models/INewsItem';

export interface INewsCardProps extends IBaseProps {
  /** News content data (headline, category, bodyText, author, date, imageUrl) */
  item: INewsItem;

  /** Height of the preview image in px (default 160) */
  imageHeight?: number;

  /** If provided, clicking the card opens this URL in a new tab */
  linkUrl?: string;

  /** Custom click handler — takes priority over linkUrl */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /** Show the card with an overdue / warning colour accent */
  isOverDue?: boolean;

  /**
   * Visual variant:
   * - `'default'` — stacked layout with image on top and text below (default)
   * - `'overlay'` — full-bleed image with text floating over a gradient overlay
   */
  variant?: 'default' | 'overlay';

  /** Locale used for date formatting (default: browser locale) */
  locale?: string;

  /** IANA time-zone identifier used for date formatting (default: browser timezone) */
  timeZone?: string;

  /** Max number of lines to show for the headline (default 1) */
  headlineLines?: number;

  /** Max number of lines to show for the body text (default 3) */
  bodyLines?: number;

  /** Hide body text. Defaults to `true` (shown). Pass `false` to hide. */
  showBodyText?: boolean;

  /** Hide author and date in the meta row. Defaults to `true` (shown). */
  showAuthorDate?: boolean;

  /** Hide view / like stats in the meta row. Defaults to `true` (shown). */
  showStats?: boolean;

  /** Show the comments count in the stats row. @default true */
  showComments?: boolean;

  /** Show a share icon-button on the card. @default false */
  showShare?: boolean;

  /** Called when the user clicks the share button. Receives the card's item. */
  onShare?: (item: INewsItem) => void;

  /**
   * Show a settings gear button on the card. Clicking it opens a panel where
   * the viewer can toggle image, body text, author/date, and stats visibility,
   * and set headline / body line clamp values. State is local to each instance.
   * @default false
   */
  showCardSettings?: boolean;

}
