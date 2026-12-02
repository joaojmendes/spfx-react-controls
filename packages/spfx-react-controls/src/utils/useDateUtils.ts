import { differenceInDays, parseISO } from "date-fns";

import { useTimeZoneHelper } from "../hooks/useTimeZoneHelper";

export const useDateUtils = (locale: string, timezone: string, _spCultureName?: string) => {
  const { getFormatRelative, formatDate } = useTimeZoneHelper(timezone, locale);
  
  const formatUtcDate = (utcdate: string,  format: string = "PP"): string => {
    const diffDays = differenceInDays(new Date(), parseISO(utcdate));
    let result = "";
    if (utcdate !== undefined) {
      if (diffDays > 7) {
        result = formatDate(utcdate, format);
      } else {
        result = getFormatRelative(utcdate);
      }
    }
    return result;
  };

  const formatTime = (time: Date): string => {

    return time.toLocaleTimeString(locale, { timeZone: timezone });
  };

  /**
 * Converts a date from a specified time zone to a UTC Date.
 * @param {string | Date} dateInput - The input date (as an ISO string or Date object).
 * @param {string} timeZone - A valid IANA time zone identifier (e.g., "America/New_York").
 * @returns {Date} - The UTC Date corresponding to the input date in the given time zone.
 */
const convertDateToUTC = (dateInput: string | Date,  ): Date => {
  // Create a Date object from the input.
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  
  // Create a formatter that outputs parts in the target time zone.
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  
  // Extract formatted parts.
  const parts = formatter.formatToParts(date);
  let year, month, day, hour, minute, second;
  for (const part of parts) {
    switch (part.type) {
      case 'year':
        year = part.value;
        break;
      case 'month':
        month = part.value;
        break;
      case 'day':
        day = part.value;
        break;
      case 'hour':
        hour = part.value;
        break;
      case 'minute':
        minute = part.value;
        break;
      case 'second':
        second = part.value;
        break;
      default:
        break;
    }
  }
  
  // Construct an ISO string in UTC by appending 'Z'.
  const utcString = `${year}-${month}-${day}T${hour}:${minute}:${second}Z`;
  return new Date(utcString);
}

  return { formatUtcDate, formatTime, convertDateToUTC };
}