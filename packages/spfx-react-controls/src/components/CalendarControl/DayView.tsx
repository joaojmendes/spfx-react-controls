import * as React from 'react';

import {
  Body1,
  Body1Strong,
  Caption1Strong,
  Subtitle1,
  Text,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { addDays, format, isToday } from 'date-fns';
import type { Locale } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

import { EventRenderer } from './EventRender';
import { IDayViewStrings } from './models/IStrings';
import { IEvent } from './models/IEvents';
import { useCalendar } from './hooks/useCalendar';
import { useDayViewStyles } from './hooks/useDayViewStyles';
import { useRef } from 'react';
import { useUtils } from './hooks/useUtils';
import { useCalendarStrings } from '../../hooks/useLocalizationStrings';
import { en } from '../../localization/defaults/en';

export interface IDayViewProps {
  events: IEvent[];
  currentDay: Date;
  height?: string | number;
  // Optional strings for localization
  strings?: IDayViewStrings;
  locale: Locale;
  timeZone: string;
}

export const defaultDayViewStrings: IDayViewStrings = en.calendar.dayView;

const ROW_HEIGHT = 33;

export const DayView: React.FC<IDayViewProps> = (props: IDayViewProps) => {
  const { events, currentDay, height, strings, locale, timeZone } = props;
  const localizedCalendarStrings = useCalendarStrings();
  const resolvedStrings = strings ?? localizedCalendarStrings.dayView ?? defaultDayViewStrings;
  const { styles } = useDayViewStyles();

  const calendarRef = useRef<HTMLDivElement>(null);
  const { getSpanSlots, getEventColors, getCalendarColors } = useUtils();
  const { getWeekEvents } = useCalendar(timeZone);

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
        <div className={styles.blankHeader} />
        {Array.from({ length: 1 }, (_, dayIndex) => {
          const day = addDays(currentDay, dayIndex);
          const isTodayClass = isToday(day) ? styles.todayHeaderCell : '';
          return (
            <div
              key={dayIndex}
              className={mergeClasses(styles.dayHeaderCell, isTodayClass)}
            >
              <Text weight="semibold" size={600} style={{ paddingRight: 10 }}>
                {format(day, 'dd', { locale })}
              </Text>
              <Subtitle1>{format(day, 'PPPP', { locale })}</Subtitle1>
            </div>
          );
        })}
      </>
    );
  }, [
    currentDay,
    styles.blankHeader,
    styles.dayHeaderCell,
    styles.todayHeaderCell,
    locale,
  ]);

  const renderFullDayEvents = React.useCallback((): JSX.Element => {
    const weekEvents = getWeekEvents(events, currentDay.toISOString());
    return (
      <>
        <div className={styles.fullDayLabel}>
          <Body1>{resolvedStrings.allDay}</Body1>
        </div>
        {Array.from({ length: 1 }, (_, dayIndex) => {
          const weekDay = format(addDays(currentDay, dayIndex), 'yyyy-MM-dd');
          const dayEvents = weekEvents.find(day => day.date === weekDay);
          const fullDayEvents = dayEvents?.fullDayEvents || [];
          return (
            <div key={dayIndex} className={styles.fullDayCell}>
              {fullDayEvents.map(event => (
                <div
                  key={event.id}
                  className={styles.fullDayEvent}
                  style={{
                    gridColumn: `${dayIndex + 2}`,
                    color: event.color
                      ?  tokens.colorNeutralForegroundInverted
                      :  tokens.colorNeutralForeground1,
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
    currentDay,
    getWeekEvents,
    styles.fullDayCell,
    styles.fullDayEvent,
    styles.fullDayLabel,
    styles.eventTitle,
    getCalendarColors,
    getEventColors,
    events,
    resolvedStrings.allDay,
  ]);

  const renderDayCells = React.useCallback((): JSX.Element[] => {
    const weekEvents = getWeekEvents(events, currentDay.toISOString());
    return Array.from({ length: 1 }, (_, dayIndex) => {
      const weekDay = format(addDays(currentDay, dayIndex), 'yyyy-MM-dd');
      const dayEvents = weekEvents.find(day => day.date === weekDay);
      return (
        <React.Fragment key={dayIndex}>
          {dayEvents?.timeSlots.map((timeSlot, slotIndex) => {
            const eventCount = timeSlot.events.length;
            return (
              <div
                key={slotIndex}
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
                    endDate
                  );
                  if (slotIndex === startSlot) {
                    return (
                      <EventRenderer
                        key={event.id}
                        event={event}
                        eventCount={eventCount}
                        spanSlots={spanSlots}
                        rowHeight={ROW_HEIGHT}
                        eventIndex={eventIndex}
                        view="day"
                        locale={locale}
                        timeZone={timeZone}
                      />
                    );
                  }
                  return null;
                })}
              </div>
            );
          })}
        </React.Fragment>
      );
    });
  }, [currentDay, getSpanSlots, getWeekEvents, styles.dayCell, events, locale, timeZone]);

  return (
    <div className={styles.container} style={{ height: height }}>
      <div ref={calendarRef} className={styles.dayGrid}>
        <div className={styles.timeColumn}>{renderTimeColumn()}</div>
        {renderDayHeaders()}
        {renderFullDayEvents()}
        {renderDayCells()}
      </div>
    </div>
  );
};

export default DayView;
