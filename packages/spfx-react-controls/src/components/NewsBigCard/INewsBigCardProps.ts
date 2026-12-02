import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { INewsItem } from '../../models/INewsItem';

export interface INewsBigCardProps extends IBaseProps {
  /** News content data (headline, category, bodyText, author, date, imageUrl) */
  item: INewsItem;

  /** Width of the image column in px (default 320) */
  imageWidth?: number;

  /** Height of the card in px or any valid CSS length (default 340) */
  height?: number | string;

  /** Visual variant:
   * - `'default'` — horizontal layout, image left, content right (default)
   * - `'overlay'` — full image background with a gradient overlay and text on top
   */
  variant?: 'default' | 'overlay';

  /** If provided, clicking the card opens this URL in a new tab */
  linkUrl?: string;

  /** Custom click handler — takes priority over linkUrl */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /** Show the card with an overdue / warning colour accent */
  isOverDue?: boolean;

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

}
