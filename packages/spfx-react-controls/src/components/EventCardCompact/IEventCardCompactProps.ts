import * as React from 'react';
import { IBaseProps } from '../baseComponentProps/IBaseProps';
import { IEventItem } from '../../models/IEventItem';

export interface IEventCardCompactProps extends IBaseProps {
  /** Event content data */
  item: IEventItem;

  /**
   * Width (px) of the left/right image panel or date-badge column when there is no image.
   * @default 90
   */
  imageWidth?: number;

  /** Minimum card height in px (card can grow taller to fit content) */
  height?: number;

  /** Side on which the image / date-badge panel is rendered. @default 'left' */
  imagePosition?: 'left' | 'right';

  /**
   * Visual variant:
   * - `'default'` — rounded card with shadow
   * - `'flat'`    — no shadow, brand-colour left border accent
   * - `'overlay'` — full-bleed background image with text over gradient
   */
  variant?: 'default' | 'flat' | 'overlay';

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

  /** Show the description text. @default false */
  showDescription?: boolean;

  /** Show the event meta row. @default true */
  showMeta?: boolean;

  /** Show the location row in meta. @default true */
  showLocation?: boolean;

  /** Show the organizer in meta. @default false */
  showOrganizer?: boolean;

  /** Show the attendees count in meta. @default false */
  showAttendees?: boolean;

  /** Show the status badge. @default true */
  showStatus?: boolean;

  /** Show a top-right action that downloads this event as an .ics calendar file. @default true */
  showAddToCalendar?: boolean;

  /**
   * What to display in the left panel when there is no image.
   * - `'date'` — full date badge (weekday / day number / month) — default
   * - `'time'` — compact time display (e.g. "09:30") — intended for agenda layout where the date is shown in the group header
   * @default 'date'
   */
  leftPanelContent?: 'date' | 'time';
}
