import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { IEventItem } from '../../models/IEventItem';

export interface IEventBigCardProps extends IBaseProps {
  /** Event content data */
  item: IEventItem;

  /**
   * Width (px) of the image panel on the left (or date-badge block when there is no image).
   * @default 320
   */
  imageWidth?: number;

  /**
   * Minimum card height in px.
   * @default 340
   */
  cardHeight?: number;

  /**
   * Visual variant:
   * - `'default'` — image left, content right
   * - `'overlay'` — full-bleed image with content floating over a gradient overlay
   */
  variant?: 'default' | 'overlay';

  /** If provided, clicking the card opens this URL in a new tab */
  linkUrl?: string;

  /** Custom click handler */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;

  /** Show the card with an overdue / warning colour accent */
  isOverDue?: boolean;

  /** Locale used for date formatting (default: browser locale) */
  locale?: string;

  /** IANA time-zone identifier used for date formatting (default: browser timezone) */
  timeZone?: string;

  /** Max number of lines to show for the title */
  headlineLines?: number;

  /** Max number of lines to show for the description */
  descriptionLines?: number;

  /** Show the description text. @default true */
  showDescription?: boolean;

  /** Show the event meta. @default true */
  showMeta?: boolean;

  /** Show the location row in meta. @default true */
  showLocation?: boolean;

  /** Show the organizer in meta. @default true */
  showOrganizer?: boolean;

  /** Show the attendees count in meta. @default true */
  showAttendees?: boolean;

  /** Show the status badge. @default true */
  showStatus?: boolean;

  /** Show a top-right action that downloads this event as an .ics calendar file. @default true */
  showAddToCalendar?: boolean;
}
