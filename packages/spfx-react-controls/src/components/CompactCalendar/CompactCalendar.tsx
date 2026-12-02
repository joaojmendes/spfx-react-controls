import * as React from "react";

import {
  format,
  startOfMonth,
  getDaysInMonth,
  addDays,
  subDays,
  getDay,
} from "date-fns";

import { mergeClasses,   } from "@fluentui/react-components";

import { IEvent } from "../calendarControl/models/IEvents";
import { useUtils } from "../calendarControl/hooks/useUtils";
import { Stack } from "../stack";
import { CalendarGrid } from "./CalendarGrid";
import { CalendarHeader } from "./CalendarHeader";
import { CompactCalendarToolbar } from "./CompactCalendarToolbar";
import { EventsList } from "./EventsList";
import { ICompactCalendarProps } from "./ICompactCalendarProps";
import {
  useCompactCalendarEvents,
  GroupedEvents,
} from "./useCompactCalendarEvents";
import { resolveLocale } from "./resolveLocale";
import { useCompactCalendarStyles } from "./useCompactCalendarStyles";
import {
  useCompactCalendarStrings,
  useLocalization,
} from "../../hooks/useLocalizationStrings";

const DEFAULT_WEEKEND_DAYS = [0, 6];

/** Build a 2D array of Date objects for the month grid. */
const getMonthDays = (
  date: Date,
  firstDayOfWeek: number,
  consistentWeeks: boolean,
): Date[][] => {
  const firstOfMonth = startOfMonth(date);
  const dayOfWeek = getDay(firstOfMonth);
  const daysInMonth = getDaysInMonth(date);

  // How many leading days from previous month
  const leadingDays = (dayOfWeek - firstDayOfWeek + 7) % 7;
  const startDate = subDays(firstOfMonth, leadingDays);

  const totalDays = consistentWeeks
    ? 42
    : Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  const weeks: Date[][] = [];
  let current = startDate;

  for (let i = 0; i < totalDays; i++) {
    const weekIdx = Math.floor(i / 7);
    if (!weeks[weekIdx]) weeks[weekIdx] = [];
    weeks[weekIdx].push(current);
    current = addDays(current, 1);
  }

  return weeks;
};

export const CompactCalendar: React.FunctionComponent<ICompactCalendarProps> = (
  props: ICompactCalendarProps,
) => {
  const {
    date,
    selectedDate: controlledSelectedDate,
    defaultSelectedDate,
    onSelectedDateChange,
    withWeekNumbers = false,
    firstDayOfWeek = 1,
    weekendDays = DEFAULT_WEEKEND_DAYS,
    consistentWeeks = true,
    highlightToday = true,
    withOutsideDays = false,
    showToolbar = false,
    events,
    onDayClick,
    onEventClick,
    onYearClick,
    renderHeader,
    renderEvent,
    eventsHeaderFormat = "EEEE, MMMM d",
    locale: localeProp,
    height,
    className,
    strings,
  } = props;

  const { styles } = useCompactCalendarStyles();
  const { getCalendarColors } = useUtils();
  const localeStrings = useCompactCalendarStrings();
  const localizationCtx = useLocalization();

  // Resolve date-fns locale: prop > LocalizationProvider context > browser default
  const dateFnsLocale = React.useMemo(
    () => resolveLocale(localeProp ?? localizationCtx?.locale),
    [localeProp, localizationCtx?.locale],
  );

  // Controlled / uncontrolled selected date
  const [internalSelectedDate, setInternalSelectedDate] =
    React.useState<Date | null>(defaultSelectedDate ?? new Date());

  const selectedDate =
    controlledSelectedDate !== undefined
      ? controlledSelectedDate
      : internalSelectedDate;

  const setSelectedDate = React.useCallback(
    (d: Date | null) => {
      if (controlledSelectedDate === undefined) {
        setInternalSelectedDate(d);
      }
      onSelectedDateChange?.(d);
    },
    [controlledSelectedDate, onSelectedDateChange],
  );

  const today = React.useMemo(() => new Date(), []);

  // Group events by date
  const groupedEvents: GroupedEvents = useCompactCalendarEvents(date, events);

  // Shortday names based on firstDayOfWeek
  const shortDays = strings?.shortDays ?? localeStrings.shortDays;
  const orderedShortDays = React.useMemo(() => {
    const ordered: string[] = [];
    for (let i = 0; i < 7; i++) {
      ordered.push(shortDays[(firstDayOfWeek + i) % 7]);
    }
    return ordered;
  }, [shortDays, firstDayOfWeek]);

  // Month grid
  const weeks = React.useMemo(
    () => getMonthDays(date, firstDayOfWeek, consistentWeeks),
    [date, firstDayOfWeek, consistentWeeks],
  );

  // Get color for event indicator dots
  const getEventColor = React.useCallback(
    (event: IEvent): string => {
      if (event.hexColor) {
        return event.hexColor;
      }
      if (event.color) {
        return getCalendarColors(event.color).backgroundColor;
      }
      return getCalendarColors("royal-blue").backgroundColor;
    },
    [getCalendarColors],
  );

  // Handle day selection
  const handleDayClick = React.useCallback(
    (dayDate: Date): void => {
      setSelectedDate(dayDate);
      onDayClick?.(dayDate);
    },
    [setSelectedDate, onDayClick],
  );

  // ---- Events for selected day ----
  const selectedDayKey = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
  const selectedDateEvents = selectedDayKey
    ? (groupedEvents[selectedDayKey] || []).sort((a, b) => {
        return new Date(a.start).getTime() - new Date(b.start).getTime();
      })
    : [];

  // ---- Render header ----
  const eventsHeader = selectedDate
    ? format(selectedDate, eventsHeaderFormat, { locale: dateFnsLocale })
    : "";

  // ---- Render ----
  return (
    <Stack
      direction="vertical"
      height={height ?? "100%"}
      className={mergeClasses(styles.root, className)}
     
    >
      {showToolbar ? (
        <CompactCalendarToolbar
          currentDate={date}
          onDateChange={(d) => props.onDateChange?.(d)}
          todayLabel={strings?.today ?? localeStrings.today}
          previousLabel={strings?.previous ?? localeStrings.previous}
          nextLabel={strings?.next ?? localeStrings.next}
        />
      ) : (
        <CalendarHeader
          date={date}
          renderHeader={renderHeader}
          onYearClick={onYearClick}
          locale={dateFnsLocale}
        />
      )}

      <CalendarGrid
        weeks={weeks}
        date={date}
        selectedDate={selectedDate}
        today={today}
        orderedShortDays={orderedShortDays}
        groupedEvents={groupedEvents}
        weekendDays={weekendDays}
        firstDayOfWeek={firstDayOfWeek}
        highlightToday={highlightToday}
        withOutsideDays={withOutsideDays}
        withWeekNumbers={withWeekNumbers}
        onDayClick={handleDayClick}
        getEventColor={getEventColor}
        locale={dateFnsLocale}
      />

      <EventsList
        events={selectedDateEvents}
        header={eventsHeader}
        allDayLabel={strings?.allDay ?? localeStrings.allDay}
        noEventsLabel={strings?.noEvents ?? localeStrings.noEvents}
        onEventClick={onEventClick}
        renderEvent={renderEvent}
        getEventColor={getEventColor}
        locale={dateFnsLocale}
      />
    </Stack>
  );
};

