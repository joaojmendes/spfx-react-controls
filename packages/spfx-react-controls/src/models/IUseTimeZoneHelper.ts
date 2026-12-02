export interface IUseTimeZoneHelperReturn {
  /** The resolved timezone string used by this hook instance (e.g. `'America/New_York'`). */
  timeZone: string;
  /**
   * Convert a UTC `Date` to the hook's configured timezone (or an override).
   * @param date - Source UTC date.
   * @param targetTimeZone - Override timezone. Defaults to the hook's configured timezone.
   */
  convertToUserTimeZone: (date: Date, targetTimeZone?: string) => Date;
  /**
   * Convert a local (timezone-aware) `Date` back to UTC.
   * @param date - Source local date.
   * @param sourceTimeZone - Override source timezone. Defaults to the hook's configured timezone.
   */
  convertFromUserTimeZone: (date: Date, sourceTimeZone?: string) => Date;
  /**
   * Format a date in a specific timezone using a `date-fns` format string.
   * @param date - Date to format.
   * @param formatStr - `date-fns` format pattern (e.g. `'PPPp'`).
   * @param targetTimeZone - Override timezone. Defaults to the hook's configured timezone.
   */
  formatInTimeZone: (date: Date, formatStr: string, targetTimeZone?: string) => string;
  /** Return the IANA timezone string of the current browser / user environment. */
  getUserTimeZone: () => string;
  /**
   * Return a human-readable relative label (e.g. `'2 hours ago'`, `'Yesterday'`).
   * @param date - Date or ISO string to compare against now.
   */
  getFormatRelative: (date: Date | string) => string;
  /**
   * Normalise a date or ISO string to a UTC `Date`.
   * @param date - Source date or ISO string.
   */
  convertDateToUTC: (date: Date | string) => Date;
  /**
   * Format a date or ISO string using a `date-fns` format pattern.
   * @param date - Source date or ISO string.
   * @param formatString - `date-fns` format pattern. Defaults to `'PPP'`.
   */
  formatDate: (date: Date | string, formatString?: string) => string;
  /** Return the UTC offset in minutes for the hook's configured timezone. */
  getTimezoneOffset: () => number;
  /**
   * Convert a date or ISO string to a formatted string in the given timezone.
   * @param date - Source date or ISO string.
   * @param tz - Override timezone. Defaults to the hook's configured timezone.
   */
  convertToTimezone: (date: Date | string, tz?: string) => string;
}
