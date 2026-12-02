import type { Locale } from 'date-fns';
import { IEvent } from '../calendarControl/models/IEvents';

export interface IEventsListProps {
  /** Events to display, already sorted */
  events: IEvent[];
  /** Formatted header string (e.g. "Monday, April 14") */
  header: string;
  /** Label to display for all-day events */
  allDayLabel: string;
  /** Label to display when there are no events */
  noEventsLabel: string;
  /** Called when an event is clicked */
  onEventClick?: (event: IEvent, e: React.MouseEvent<HTMLElement>) => void;
  /** Custom event item renderer */
  renderEvent?: (event: IEvent, defaultElement: React.ReactNode) => React.ReactNode;
  /** Resolves the color for an event */
  getEventColor: (event: IEvent) => string;
  /** Resolved date-fns locale for formatting */
  locale?: Locale;
}
