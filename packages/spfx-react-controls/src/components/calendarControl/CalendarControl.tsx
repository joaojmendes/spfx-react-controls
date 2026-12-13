import * as React from "react";

import {
  Body1,
  FluentProvider,
  IdPrefixProvider,
  tokens,
} from "@fluentui/react-components";
import {
  ICalendarControlStrings,
  IDayViewStrings,
  IToolbarStrings,
  IWeekViewStrings,
} from "./models/IStrings";
import { addDays, format, startOfMonth, startOfWeek } from "date-fns";
import type { Day as Weekday, Locale } from "date-fns";
import { useEffect, useRef, useState } from "react";

import { Day } from "./Day";
import DayView from "./DayView";
import { ECalendarViews } from "./models/ECalendarViews";
import { ICalendarControlProps } from "./models/ICalendarControlProps";
import { ICalendarDay } from "./models/ICalendarDay";
import { IEvent } from "./models/IEvents";
import { ResizeObserver } from "@juggle/resize-observer";
import { Stack as Stack } from "../Stack";
import Toolbar from "./Toolbar";
import WeekView from "./WeekView";
import { useCalendar } from "./hooks/useCalendar";
import { useCalendarStyles } from "./hooks/useCalendarStyles";
import {
  useCalendarStrings,
  useCommonStrings,
  useLocalization,
} from "../../hooks/useLocalizationStrings";
import { resolveCalendarInitialDate } from "./calendarControlUtils";
import { resolveLocale } from "../CompactCalendar/resolveLocale";
import { en } from "../../localization/defaults/en";

// Default values for the strings
export const defaultCalendarControlStrings: ICalendarControlStrings =
  en.calendar.calendarControl;

interface CalendarState {
  currentDate: Date;
}

// Render month view props
interface RenderMonthViewProps {
  events: IEvent[];
  currentDate: Date;
  rowHeight: number | null;
  getCalendarDays: (date: Date) => ICalendarDay[];
  getEventsForDay: (dateObj: ICalendarDay) => IEvent[];
  styles: any;
  onDaySlotClick?: (date: Date) => void;
  height: number;
  calendarRef: React.RefObject<HTMLDivElement>;
  strings: ICalendarControlStrings;
  locale: Locale;
  firstDayOfWeek: Weekday;
  timeZone: string;
}
// Render month view
const RenderMonthView: React.FC<RenderMonthViewProps> = ({
  currentDate,
  rowHeight,
  getCalendarDays,
  getEventsForDay,
  styles,
  onDaySlotClick,
  height,
  calendarRef,
  strings,
  locale,
  firstDayOfWeek,
  timeZone,
}) => {
  const commonStrings = useCommonStrings();
  const daysOfWeek =
    strings?.daysOfWeek || defaultCalendarControlStrings.daysOfWeek;
  const orderedDaysOfWeek = React.useMemo(
    () => [
      ...daysOfWeek.slice(firstDayOfWeek),
      ...daysOfWeek.slice(0, firstDayOfWeek),
    ],
    [daysOfWeek, firstDayOfWeek],
  );
  return (
    <Stack
      height={height}
      width="100%"
      justifyContent="flex-start"
      alignItems="flex-start"
    >
      <div
        className={styles.calendarWrapper}
        ref={calendarRef}
        role="grid"
        aria-label={commonStrings.calendar}
      >
        {orderedDaysOfWeek.map((day, index) => {
          const weekday = (firstDayOfWeek + index) % 7;
          const isWeekend = weekday === 0 || weekday === 6;
          return (
            <Body1
              key={day}
              className={styles.dayHeader}
              style={{
                color: isWeekend
                  ? tokens.colorPaletteRedForeground1
                  : undefined,
              }}
              role="columnheader"
            >
              {day}
            </Body1>
          );
        })}
        {getCalendarDays(currentDate).map((dateObj, index) => {
          const { day, currentMonth } = dateObj;
          const dayEvents = currentMonth ? getEventsForDay(dateObj) : [];
          return (
            <Day
              key={index}
              day={day}
              date={dateObj.date}
              currentMonth={dateObj.currentMonth}
              events={dayEvents}
              columnHeight={rowHeight || 0}
              onDayClick={onDaySlotClick}
              locale={locale}
              timeZone={timeZone}
            />
          );
        })}
      </div>
    </Stack>
  );
};

interface RenderWeekViewProps {
  events: IEvent[];
  currentDay: Date;
  height: number;
  strings: IWeekViewStrings;
  locale: Locale;
  firstDayOfWeek: Weekday;
  timeZone: string;
}

const RenderWeekView: React.FC<RenderWeekViewProps> = React.memo(
  ({
    events,
    currentDay,
    height,
    strings,
    locale,
    firstDayOfWeek,
    timeZone,
  }) => {
    return (
      <WeekView
        events={events}
        currentDay={currentDay}
        height={height}
        strings={strings}
        locale={locale}
        firstDayOfWeek={firstDayOfWeek}
        timeZone={timeZone}
      />
    );
  },
);

interface RenderDayViewProps {
  events: IEvent[];
  currentDay: Date;
  height: number;
  strings: IDayViewStrings;
  locale: Locale;
  timeZone: string;
}

const RenderDayView: React.FC<RenderDayViewProps> = React.memo(
  ({ events, currentDay, height, strings, locale, timeZone }) => {
    return (
      <DayView
        currentDay={currentDay}
        events={events}
        height={height}
        strings={strings}
        locale={locale}
        timeZone={timeZone}
      />
    );
  },
);

export const CalendarControl: React.FC<ICalendarControlProps> = ({
  events,
  defaultDate,
  locale: localeProp,
  timeZone: timeZoneProp,
  firstDayOfWeek: firstDayOfWeekProp,
  height = 800,
  theme,
  onDayChange,
  onMonthChange,
  onWeekChange,
  onViewChange,
  onDaySlotClick,
  defaultView,
  strings,
}: ICalendarControlProps) => {
  const { styles } = useCalendarStyles();
  const localizedCalendarStrings = useCalendarStrings();
  const localizationContext = useLocalization();
  const resolvedStrings = strings ?? localizedCalendarStrings;
  const locale = React.useMemo(
    () => resolveLocale(localeProp ?? localizationContext?.locale),
    [localeProp, localizationContext?.locale],
  );
  const timeZone =
    timeZoneProp ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const firstDayOfWeek =
    firstDayOfWeekProp ?? locale.options?.weekStartsOn ?? 0;
  const calendarRef = useRef<HTMLDivElement>(null);
  const [rowHeight, setRowHeight] = useState<number | null>(null);
  const totalDisplayedDays = 42;
  const rowHeightRef = useRef<number>(0);
  const [currentDate, setCurrentDate] = useState<CalendarState["currentDate"]>(
    () => resolveCalendarInitialDate(defaultDate),
  );
  // Default view
  const [selectedView, setSelectedView] = useState<ECalendarViews>(
    defaultView ?? ECalendarViews.Month,
  );

  // Get month calendar
  const { getMonthCalendar } = useCalendar(timeZone);
  // Get calendar days
  const getCalendarDays = React.useCallback(
    (date: Date): ICalendarDay[] => {
      const month = date.getMonth();
      const firstDayOfMonth = startOfMonth(date);
      const firstDayOfCalendar = startOfWeek(firstDayOfMonth, {
        weekStartsOn: firstDayOfWeek,
      });
      const calendarDays = Array.from(
        { length: totalDisplayedDays },
        (_, index): ICalendarDay => {
          const relativeDay = addDays(firstDayOfCalendar, index);
          return {
            day: relativeDay.getDate(),
            currentMonth: relativeDay.getMonth() === month,
            date: relativeDay,
          };
        },
      );
      return calendarDays;
    },
    [firstDayOfWeek, totalDisplayedDays],
  );
  // Handle month change
  const handleMonthChange = React.useCallback(
    (date: Date): void => {
      onMonthChange && onMonthChange(date);
      setCurrentDate(date);
    },
    [onMonthChange],
  );
  // Handle day change
  const handleDayChange = React.useCallback(
    (date: Date): void => {
      onDayChange && onDayChange(date);
      setCurrentDate(date);
    },
    [onDayChange],
  );
  // Handle week change
  const handleWeekChange = React.useCallback(
    (date: Date): void => {
      onWeekChange && onWeekChange(date);
      setCurrentDate(date);
    },
    [onWeekChange],
  );
  // Handle view change
  const handleViewChange = React.useCallback(
    (view: ECalendarViews): void => {
      onViewChange && onViewChange(view);
      setSelectedView(view);
    },
    [onViewChange],
  );
  // Get events for the day
  const getEventsForDay = React.useCallback(
    (dateObj: ICalendarDay): IEvent[] => {
      const { date } = dateObj;
      const monthEvents = getMonthCalendar(
        events,
        currentDate.getFullYear(),
        currentDate.getMonth(),
      );
      const dayString = format(date, "yyyy-MM-dd");
      return monthEvents[dayString]?.flatMap((slot) => slot) || [];
    },
    [currentDate, events],
  );
  // Set the row height based on the calendarRef
  const handleResize = React.useCallback((): void => {
    if (calendarRef.current) {
      requestAnimationFrame(() => {
        if (calendarRef.current) {
          const firstDataColumnCell = calendarRef.current.querySelector(
            `.${styles.calendarWrapper} > div:nth-child(8)`,
          ) as HTMLDivElement;
          if (firstDataColumnCell) {
            setRowHeight(firstDataColumnCell.offsetHeight);
            rowHeightRef.current = firstDataColumnCell.offsetHeight;
          }
        }
      });
    }
  }, [styles.calendarWrapper]);

  useEffect(() => {
    const observer = new ResizeObserver(handleResize);
    if (calendarRef.current) {
      observer.observe(calendarRef.current);
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [handleResize, selectedView]);

  // Set the default view
  useEffect(() => {
    setSelectedView(defaultView || ECalendarViews.Month);
  }, [defaultView]);
  // Render content based on the selected view
  const RenderContent = React.useCallback(() => {
    switch (selectedView) {
      case ECalendarViews.Month:
        return (
          <RenderMonthView
            events={events}
            currentDate={currentDate}
            rowHeight={rowHeight}
            getCalendarDays={getCalendarDays}
            getEventsForDay={getEventsForDay}
            styles={styles}
            onDaySlotClick={onDaySlotClick}
            height={height as number}
            calendarRef={calendarRef}
            strings={resolvedStrings.calendarControl as ICalendarControlStrings}
            locale={locale}
            firstDayOfWeek={firstDayOfWeek}
            timeZone={timeZone}
          />
        );
      case ECalendarViews.Week:
        return (
          <RenderWeekView
            events={events}
            currentDay={currentDate}
            height={height as number}
            strings={resolvedStrings.weekView as IWeekViewStrings}
            locale={locale}
            firstDayOfWeek={firstDayOfWeek}
            timeZone={timeZone}
          />
        );
      case ECalendarViews.Day:
        return (
          <RenderDayView
            events={events}
            currentDay={currentDate}
            height={height as number}
            strings={resolvedStrings.dayView as IDayViewStrings}
            locale={locale}
            timeZone={timeZone}
          />
        );
      default:
        return (
          <RenderMonthView
            events={events}
            currentDate={currentDate}
            rowHeight={rowHeight}
            getCalendarDays={getCalendarDays}
            getEventsForDay={getEventsForDay}
            styles={styles}
            onDaySlotClick={onDaySlotClick}
            height={height as number}
            calendarRef={calendarRef}
            strings={resolvedStrings.calendarControl as ICalendarControlStrings}
            locale={locale}
            firstDayOfWeek={firstDayOfWeek}
            timeZone={timeZone}
          />
        );
    }
  }, [
    selectedView,
    events,
    currentDate,
    rowHeight,
    getCalendarDays,
    getEventsForDay,
    styles,
    onDaySlotClick,
    height,
    resolvedStrings.calendarControl,
    resolvedStrings.dayView,
    resolvedStrings.weekView,
    locale,
    firstDayOfWeek,
    timeZone,
  ]);
  // Render the calendar control
  const content = (
    <Stack height="100%" justifyContent="flex-start">
      <Toolbar
        selectedView={selectedView}
        onSelectedView={handleViewChange}
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        onWeekChange={handleWeekChange}
        onMonthChange={handleMonthChange}
        onDayChange={handleDayChange}
        strings={resolvedStrings.toolbar as IToolbarStrings}
        calendarStrings={resolvedStrings}
        locale={locale}
        timeZone={timeZone}
        firstDayOfWeek={firstDayOfWeek}
      />
      <RenderContent />
    </Stack>
  );

  return (
    <IdPrefixProvider value="calendarControl-">
      {theme ? (
        <FluentProvider
          theme={theme}
          applyStylesToPortals={true}
          style={{ width: "100%" }}
        >
          {content}
        </FluentProvider>
      ) : (
        <div style={{ width: "100%" }}>{content}</div>
      )}
    </IdPrefixProvider>
  );
};

export default CalendarControl;
