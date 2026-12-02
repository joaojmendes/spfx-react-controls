import * as React from 'react';

import {
  MenuItemRadio,
} from '@fluentui/react-components';
import { ClockRegular } from '@fluentui/react-icons';

import { IOptionTimeProps } from './IOptionTimeProps';
import { useOptionTimeStyles } from './useOptionTimeStyles';

/* ─── Constants ─── */

/** Radio group name used by MenuItemRadio. */
export const TIME_RADIO_GROUP = 'time';

/* ─── Helpers ─── */

/** Build a Date with the given hour/minute on the anchor date. */
const buildTime = (anchor: Date, hours: number, minutes: number): Date => {
  const date = new Date(anchor);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

/** Format a Date to a time string respecting hourCycle and showSeconds. */
export const formatTime = (
  date: Date,
  hourCycle?: IOptionTimeProps['hourCycle'],
  showSeconds?: boolean
): string => {
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    ...(showSeconds && { second: '2-digit' }),
    ...(hourCycle && { hourCycle }),
  };
  return new Intl.DateTimeFormat(undefined, options).format(date);
};

/** Build a key string from hours:minutes (e.g. "09:30"). */
export const timeKey = (date: Date): string => {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

/** Generate the list of time slots. */
const generateTimeSlots = (
  startHour: number,
  endHour: number,
  increment: number,
  anchor: Date
): Date[] => {
  const slots: Date[] = [];
  const startMinutes = startHour * 60;
  const endMinutes = endHour * 60;

  for (let m = startMinutes; m < endMinutes; m += increment) {
    const hours = Math.floor(m / 60);
    const minutes = m % 60;
    slots.push(buildTime(anchor, hours, minutes));
  }
  return slots;
};

/* ─── Component ─── */

/**
 * OptionTime – renders a scrollable list of MenuItemRadio time slots.
 * Each item is a time slot generated from startHour → endHour
 * with the given increment. Follows the same sub-component
 * pattern as CalendarMonth inside SelectMonth.
 */
export const OptionTime: React.FunctionComponent<IOptionTimeProps> = React.memo(
  (props: React.PropsWithChildren<IOptionTimeProps>) => {
    const {
      onTimeSelect,
      hourCycle,
      showSeconds = false,
      startHour = 0,
      endHour = 24,
      increment = 30,
      dateAnchor,
    } = props;

    const styles = useOptionTimeStyles();
    const anchor = React.useMemo(() => dateAnchor ?? new Date(), [dateAnchor]);

    const timeSlots = React.useMemo(
      () => generateTimeSlots(startHour, endHour, increment, anchor),
      [startHour, endHour, increment, anchor]
    );

    const handleClick = React.useCallback(
      (time: Date, label: string) => () => {
        onTimeSelect(time, label);
      },
      [onTimeSelect]
    );

    return (
      <div className={styles.root}>
        {timeSlots.map((time) => {
          const label = formatTime(time, hourCycle, showSeconds);
          const key = timeKey(time);
          return (
            <MenuItemRadio
              key={key}
              name={TIME_RADIO_GROUP}
              value={key}
              onClick={handleClick(time, label)}
              icon={<ClockRegular />}
              className={styles.item}
            >
              {label}
            </MenuItemRadio>
          );
        })}
      </div>
    );
  }
);
