import type { Locale } from 'date-fns';
import { IEvent } from '../calendarControl/models/IEvents';
import { GroupedEvents } from './useCompactCalendarEvents';

export interface ICalendarGridProps {
  /** 2D array of Date objects representing the month grid */
  weeks: Date[][];
  /** The current month date (used for outside-month detection) */
  date: Date;
  /** Currently selected date */
  selectedDate: Date | null;
  /** Today's date */
  today: Date;
  /** Ordered short day names for the weekday header row */
  orderedShortDays: string[];
  /** Events grouped by date key */
  groupedEvents: GroupedEvents;
  /** Indices of weekend days (0–6) */
  weekendDays: number[];
  /** First day of the week (0=Sunday, 1=Monday, etc.) */
  firstDayOfWeek: number;
  /** Whether to highlight today's date */
  highlightToday: boolean;
  /** Whether to display days from adjacent months */
  withOutsideDays: boolean;
  /** Whether to show week numbers in the first column */
  withWeekNumbers: boolean;
  /** Called when a day cell is clicked */
  onDayClick: (date: Date) => void;
  /** Resolves the display color for an event */
  getEventColor: (event: IEvent) => string;
  /** Resolved date-fns locale for formatting */
  locale?: Locale;
}
