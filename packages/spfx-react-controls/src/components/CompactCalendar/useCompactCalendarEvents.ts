import { useMemo } from 'react';

import {
  format,
  startOfDay,
  addDays,
  isBefore,
  isEqual,
  isSameMonth,
} from 'date-fns';

import { IEvent } from '../calendarControl/models/IEvents';

export type GroupedEvents = Record<string, IEvent[]>;

const isMultiDayEvent = (event: IEvent): boolean => {
  const start = startOfDay(new Date(event.start));
  const end = startOfDay(new Date(event.end));
  return start.getTime() !== end.getTime();
};

const groupEventByDate = (event: IEvent, groupedEvents: GroupedEvents): void => {
  if (isMultiDayEvent(event)) {
    const startDate = startOfDay(new Date(event.start));
    const endDate = startOfDay(new Date(event.end));

    let current = startDate;
    while (isBefore(current, endDate) || isEqual(current, endDate)) {
      const dateKey = format(current, 'yyyy-MM-dd');
      if (!groupedEvents[dateKey]) {
        groupedEvents[dateKey] = [];
      }
      groupedEvents[dateKey].push(event);
      current = addDays(current, 1);
    }
    return;
  }

  const eventDate = format(new Date(event.start), 'yyyy-MM-dd');
  if (!groupedEvents[eventDate]) {
    groupedEvents[eventDate] = [];
  }
  groupedEvents[eventDate].push(event);
}

const getCompactCalendarEvents = (
  date: Date,
  events: IEvent[] | undefined
): GroupedEvents => {
  const groupedEvents: GroupedEvents = {};

  if (!events) {
    return groupedEvents;
  }

  const ids = new Set<string>();

  for (const event of events) {
    const eventStart = new Date(event.start);

    if (isSameMonth(eventStart, date)) {
      if (ids.has(event.id)) {
        console.warn(
          `[CompactCalendar] Duplicate event id found: ${event.id}`
        );
        continue;
      }
      ids.add(event.id);
      groupEventByDate(event, groupedEvents);
    }
  }

  return groupedEvents;
}

/**
 * Hook that groups calendar events by date for a given month.
 * Memoizes the result to avoid unnecessary recalculations.
 *
 * @param date - The month to group events for
 * @param events - Array of events to group
 * @returns Events grouped by date key ('yyyy-MM-dd')
 */
export   const useCompactCalendarEvents = (
  date: Date,
  events: IEvent[] | undefined
): GroupedEvents => {
  return useMemo(
    () => getCompactCalendarEvents(date, events),
    [date, events]
  );
}
