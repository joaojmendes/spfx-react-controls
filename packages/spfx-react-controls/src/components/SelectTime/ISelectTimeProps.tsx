/* ─── Props ─── */

export interface ISelectTimeProps {
  /** Callback invoked when a time is selected. */
  onSelected: (time: Date) => void;
  /** Currently selected time value. */
  value?: Date;
  /** Placeholder text displayed in the trigger button when no time is selected. */
  placeholder?: string;
  /**
   * A string value indicating whether the 12-hour format ("h11", "h12")
   * or the 24-hour format ("h23", "h24") should be used.
   * Defaults to the user's locale preference.
   */
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  /** If true, show seconds in the time labels. */
  showSeconds?: boolean;
  /** Start hour (inclusive) for the time range, 0-23. @default 0 */
  startHour?: number;
  /** End hour (exclusive) for the time range, 1-24. @default 24 */
  endHour?: number;
  /** Time increment, in minutes, of the options. @default 30 */
  increment?: number;
  /** The date anchor used for generating time options. Defaults to today. */
  dateAnchor?: Date;
}
