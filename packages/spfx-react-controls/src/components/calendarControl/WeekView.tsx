import * as React from 'react';

import {
  Body1,
  Body1Strong,
  Caption1Strong,
  Text,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { addDays, format, isToday, startOfWeek } from 'date-fns';
import type { Day, Locale } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { useEffect, useRef, useState } from 'react';

import { EventRenderer } from './EventRender';
import { IEvent } from './models/IEvents';
import { IWeekViewStrings } from './models/IStrings';
import { ResizeObserver } from '@juggle/resize-observer';
import { useCalendar } from './hooks/useCalendar';
import { useUtils } from './hooks/useUtils';
import { useWeekViewStyles } from './hooks/useWeekViewStyles';
import { useCalendarStrings } from '../../hooks/useLocalizationStrings';
import { en } from '../../localization/defaults/en';

// Default strings values
export const defaultWeekViewStrings: IWeekViewStrings = en.calendar.weekView;

export interface IWeekViewProps {
  events: IEvent[];
  currentDay: Date;
  height?: string | number;
  // Optional strings prop for localization
  strings?: IWeekViewStrings;
  locale: Locale;
  timeZone: string;
  firstDayOfWeek: Day;
}

export const WeekView: React.FC<IWeekViewProps> = (props: IWeekViewProps) => {
  const {
    events,
    currentDay,
    height,
    strings,
    locale,
    timeZone,
    firstDayOfWeek,
  } = props;
  const localizedCalendarStrings = useCalendarStrings();
  const resolvedStrings = strings ?? localizedCalendarStrings.weekView ?? defaultWeekViewStrings;
  const { styles } = useWeekViewStyles();
  const [currentDate] = useState(currentDay);
  const [rowHeight, setRowHeight] = useState<number>(32); // Default row height
  const calendarRef = useRef<HTMLDivElement>(null);
  const {
    getSpanSlots,
    getEventColors,
    getCalendarColors,
  } = useUtils();
  const weekStart = startOfWeek(currentDate, { weekStartsOn: firstDayOfWeek });

  const { getWeekEvents } = useCalendar(timeZone);

  // Dynamic row height calculation using ResizeObserver
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (calendarRef.current) {
        const firstRowCell = calendarRef.current.querySelector(
          '.dayCell'
        ) as HTMLDivElement;
        if (firstRowCell) {
          setRowHeight(firstRowCell.offsetHeight);
        }
      }
    });
    if (calendarRef.current) {
      observer.observe(calendarRef.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  const renderTimeColumn = React.useCallback((): JSX.Element[] => {
    return Array.from({ length: 24 }, (_, hour) => (
      <React.Fragment key={hour}>
        <div className={styles.timeCell}>
          <Body1Strong>{format(new Date(2000, 0, 1, hour), 'p', { locale })}</Body1Strong>
        </div>
        <div className={styles.timeCell} />
      </React.Fragment>
    ));
  }, [locale, styles.timeCell]);

  const renderDayHeaders = React.useCallback((): JSX.Element => {
    return (
      <>
        {/* Blank Header Cell */}
        <div className={styles.blankHeader} />
        {/* Day Headers */}
        {Array.from({ length: 7 }, (_, dayIndex) => {
          const day = addDays(weekStart, dayIndex);
          const isTodayClass = isToday(day) ? styles.todayHeaderCell : '';
          return (
            <div
              key={dayIndex}
              className={mergeClasses(styles.dayHeaderCell, isTodayClass)}
            >
              <Text weight="regular" size={600} style={{ paddingRight: 10 }}>
                {format(day, 'dd', { locale })}
              </Text>
              <Body1>{format(day, 'EEE', { locale })}</Body1>
            </div>
          );
        })}
      </>
    );
  }, [locale, weekStart, styles]);

  const renderFullDayEvents = React.useCallback((): JSX.Element => {
    const weekEvents = getWeekEvents(events, weekStart.toISOString());
    return (
      <>
        <div className={styles.fullDayLabel}>
          <Body1>{resolvedStrings.allDay}</Body1>
        </div>
        {Array.from({ length: 7 }, (_, dayIndex) => {
          const weekDay = format(addDays(weekStart, dayIndex), 'yyyy-MM-dd');
          const dayEvents = weekEvents.find(day => day.date === weekDay);
          const fullDayEvents = dayEvents?.fullDayEvents || [];

          return (
            <div key={dayIndex} className={styles.fullDayCell}>
              {fullDayEvents.map(event => (
                <div
                  key={event.id}
                  className={styles.fullDayEvent}
                  style={{
                    gridColumn: `${dayIndex + 2}`, // Position event in the correct day column
                    color: event.color || event.hexColor
                      ? tokens.colorNeutralForegroundInverted
                      : tokens.colorNeutralForeground1,
                    backgroundColor: event.color
                      ? getCalendarColors(event.color).backgroundColor
                      : getEventColors(event.category!).backgroundColor,
                  }}
                >
                  <Caption1Strong className={styles.eventTitle}>
                    {event.title}
                  </Caption1Strong>
                </div>
              ))}
            </div>
          );
        })}
      </>
    );
  }, [
    weekStart,
    styles,
    getWeekEvents,
    getCalendarColors,
    getEventColors,
    events,
    resolvedStrings.allDay,
  ]);


const renderDayCells = React.useCallback((): JSX.Element[] => {
  const weekEvents = getWeekEvents(events, weekStart.toISOString());

  return Array.from({ length: 7 }, (_, dayIndex) => {
    const weekDay = format(addDays(weekStart, dayIndex), "yyyy-MM-dd");
    const dayEvents = weekEvents.find((day) => day.date === weekDay);

    return (
      <React.Fragment key={`week-day-${weekDay}`}>
        {dayEvents?.timeSlots.map((timeSlot, slotIndex) => {
          const eventCount = timeSlot.events.length;

          return (
            <div
              key={`${weekDay}-slot-${slotIndex}`}
              className={styles.dayCell}
              style={{
                gridRow: slotIndex + 3,
              }}
            >
              {timeSlot.events.map((event, eventIndex) => {
                const startDate = toZonedTime(event.start, timeZone);
                const endDate = toZonedTime(event.end, timeZone);

                const { spanSlots, startSlot } = getSpanSlots(
                  startDate,
                  endDate,
                );

                if (slotIndex !== startSlot) {
                  return null;
                }

                return (
                  <EventRenderer
                    key={`${weekDay}-${slotIndex}-${event.id}`}
                    event={event}
                    eventCount={eventCount}
                    spanSlots={spanSlots}
                    rowHeight={rowHeight}
                    eventIndex={eventIndex}
                    view="week"
                    locale={locale}
                    timeZone={timeZone}
                  />
                );
              })}
            </div>
          );
        })}
      </React.Fragment>
    );
  });
}, [
  weekStart,
  styles.dayCell,
  getWeekEvents,
  getSpanSlots,
  rowHeight,
  events,
  locale,
  timeZone,
]);

  return (
    <div className={styles.container} style={{ height: height }}>
      {/* Week Grid */}
      <div ref={calendarRef} className={styles.weekGrid}>
        <div className={styles.timeColumn}>{renderTimeColumn()}</div>
        {renderDayHeaders()}
        {renderFullDayEvents()}
        {renderDayCells()}
      </div>
    </div>
  );
};

export default WeekView;
