import { ECalendarViews } from "./ECalendarViews";
import { IEvent } from "./IEvents";
import { IStrings } from "./IStrings";
import { Theme } from "@fluentui/react-components";
import type { Locale } from "date-fns";

export interface ICalendarControlProps {
  events: IEvent[];
  /** Date initially displayed by the uncontrolled calendar. Defaults to today. */
  defaultDate?: Date;
  /** Locale used to format dates. Defaults to the localization context or browser locale. */
  locale?: string | Locale;
  /** IANA time-zone used to group and format event instants. Defaults to the browser time-zone. */
  timeZone?: string;
  /** First weekday, where 0 is Sunday and 6 is Saturday. Defaults to the locale preference. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  height?: string | number
  theme?: Theme
  onMonthChange?: (date: Date) => void;
  onDayChange?: (date: Date) => void;
  onWeekChange?: (date: Date) => void;
  onNext?: (date: Date) => void;
  onPrev?: (date:Date) => void;
  onViewChange?: (view: string) => void;
  onDaySlotClick?: (date: Date) => void;
  defaultView?: ECalendarViews;
  strings?: IStrings;
}
