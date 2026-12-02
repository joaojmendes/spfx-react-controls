import type { Locale } from 'date-fns';
import { IEvent } from '../calendarControl/models/IEvents';
import { ICompactCalendarStrings as ILocaleCompactCalendarStrings } from '../../localization/ILibraryStrings';

export interface ICompactCalendarRenderHeaderInput {
  date: Date;
  defaultHeader: React.ReactNode;
}

export interface ICompactCalendarProps {
  /** Date representing the month to display */
  date: Date;
  /** Called when the displayed month changes */
  onDateChange?: (date: Date) => void;
  /** Currently selected date (controlled) */
  selectedDate?: Date | null;
  /** Default selected date (uncontrolled) */
  defaultSelectedDate?: Date | null;
  /** Called when the selected date changes */
  onSelectedDateChange?: (date: Date | null) => void;
  /** Show week numbers in the first column. @default false */
  withWeekNumbers?: boolean;
  /** Number 0–6 where 0 = Sunday and 6 = Saturday. @default 1 (Monday) */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Indices of weekend days (0–6). @default [0, 6] */
  weekendDays?: number[];
  /** Always render 6 weeks in the month view. @default true */
  consistentWeeks?: boolean;
  /** Highlight the current day. @default true */
  highlightToday?: boolean;
  /** Display days from adjacent months to fill weeks. @default false */
  withOutsideDays?: boolean;
  /** Events to display */
  events?: IEvent[];
  /** Called when a day is clicked */
  onDayClick?: (date: Date) => void;
  /** Called when an event is clicked */
  onEventClick?: (event: IEvent, e: React.MouseEvent<HTMLElement>) => void;
  /** Called when the year back button is clicked */
  onYearClick?: () => void;
  /** Show a navigation toolbar (Today, month picker, prev/next). Replaces the default header. @default false */
  showToolbar?: boolean;
  /** Custom header renderer (ignored when showToolbar is true) */
  renderHeader?: (input: ICompactCalendarRenderHeaderInput) => React.ReactNode;
  /** Custom event item renderer */
  renderEvent?: (event: IEvent, defaultElement: React.ReactNode) => React.ReactNode;
  /** date-fns format string for the events list header. @default 'EEEE, MMMM d' */
  eventsHeaderFormat?: string;
  /** Locale for date formatting. Pass a BCP47 string (e.g. 'en-US', 'fr') or a date-fns Locale object. Auto-detects from LocalizationProvider or browser default if not set. */
  locale?: string | Locale;
  /** Height of the component */
  height?: string | number;
  /** Additional CSS class name */
  className?: string;
  /** Strings override for i18n */
  strings?: Partial<ILocaleCompactCalendarStrings>;
}
