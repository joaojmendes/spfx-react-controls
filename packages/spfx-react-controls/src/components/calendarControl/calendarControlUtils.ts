import type { Locale } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

export function resolveCalendarInitialDate(
  defaultDate: Date | undefined,
  fallbackDate: Date = new Date(),
): Date {
  const defaultTime = defaultDate?.getTime();

  return defaultTime !== undefined && Number.isFinite(defaultTime)
    ? new Date(defaultTime)
    : new Date(fallbackDate.getTime());
}

export function formatCalendarEventDate(
  date: Date | string,
  timeZone: string,
  format: string,
  locale: Locale,
): string {
  return formatInTimeZone(date, timeZone, format, { locale });
}
