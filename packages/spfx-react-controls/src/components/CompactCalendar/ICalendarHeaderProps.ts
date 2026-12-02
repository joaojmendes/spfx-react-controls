import type { Locale } from 'date-fns';

export interface ICalendarHeaderProps {
  /** The current month/year date */
  date: Date;
  /** Custom header renderer — receives the date and the default header element */
  renderHeader?: (input: { date: Date; defaultHeader: React.ReactNode }) => React.ReactNode;
  /** Called when the year button is clicked */
  onYearClick?: () => void;
  /** Resolved date-fns locale for formatting */
  locale?: Locale;
}
