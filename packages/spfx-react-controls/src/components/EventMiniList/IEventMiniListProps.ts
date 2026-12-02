import * as React from 'react';
import { IEventItem } from '../../models/IEventItem';

export interface IEventMiniListProps {
  /** List of events to display */
  items: IEventItem[];
  /**
   * Maximum width of the list container.
   * Accepts a number (treated as px) or any valid CSS width value.
   * @default 400
   */
  maxWidth?: string | number;
  /** Optional heading rendered above the list */
  title?: string;
  /** Locale for date formatting (defaults to browser locale) */
  locale?: string;
  /** IANA timezone identifier (defaults to browser timezone) */
  timeZone?: string;
  /** Click handler — receives the event item and the mouse event */
  onClick?: (item: IEventItem, ev: React.MouseEvent<HTMLDivElement>) => void;
  /**
   * Title shown when there are no events.
   * @default 'No upcoming events'
   */
  emptyStateTitle?: string;
  /**
   * Description shown when there are no events.
   * @default 'There are no scheduled events to display.'
   */
  emptyStateDescription?: string;
  /** Additional CSS class name */
  className?: string;
}
