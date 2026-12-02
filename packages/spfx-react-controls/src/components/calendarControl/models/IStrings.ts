/**
 * Interface representing the strings used in various components of the calendar control.
 */

 
 
export interface IStrings {
     /**
   * Strings related to the calendar control.
   */
    calendarControl: ICalendarControlStrings;
  /**
   * Strings related to the calendar view selection.
   */
  selectCalendarView: ISelectCalendarViewStrings;

  /**
   * Strings related to the event popover card.
   */
  eventPopoverCard: IEventPopoverCardStrings;

  /**
   * Strings related to the event details popover.
   */
  eventDetailsPopover: IEventDetailsPopoverStrings;

  /**
   * Strings related to the day view.
   */
  dayView: IDayViewStrings;

  /**
   * Strings related to the toolbar.
   */
  toolbar: IToolbarStrings;

  /**
   * Strings related to the week view.
   */
  weekView: IWeekViewStrings;

  /**
   * Strings related to the calendar month view.
   */
  calendarMonth: ICalendarMonthStrings;

  /**
   * Strings related to the week selection.
   */
  selectWeek: ISelectWeekStrings;
}

export interface ICalendarControlStrings {
  daysOfWeek: string[];
 
}


/**
 * Interface representing the strings used for selecting different calendar views.
 */
/**
 * Interface representing the strings used for selecting calendar views.
 */
export interface ISelectCalendarViewStrings {
  /**
   * The string representing the month view.
   */
  month: string;

  /**
   * The string representing the week view.
   */
  week: string;

  /**
   * The string representing the day view.
   */
  day: string;
}

/**
 * Interface representing the strings used in the Event Popover Card component.
 */

/**
 * Interface representing the strings used in the event popover card.
 */
export interface IEventPopoverCardStrings {
  /**
   * The string used to separate the start and end times.
   */
  timeSeparator: string;

  /**
   * The suffix added to the hour display.
   */
  hourSuffix: string;
}

/**
 * Interface representing the strings used in the event details popover.
 */
export interface IEventDetailsPopoverStrings {
  /**
   * The label for the start time of the event.
   */
  start: string;

  /**
   * The label for the end time of the event.
   */
  end: string;

  /**
   * The label for the location of the event.
   */
  location: string;

  /**
   * The label for the attendees of the event.
   */
  attendees: string;

  /**
   * The label for the details of the event.
   */
  details: string;
}

/**
 * Interface representing localized strings for the day view in a calendar control.
 */
export interface IDayViewStrings {
  /**
   * String representing the "All Day" label.
   */
  allDay: string;
  // You can add additional localized strings here if needed.
}

/**
 * Interface representing the strings used in the toolbar of the calendar control.
 */
export interface IToolbarStrings {
  /**
   * The label for the "today" button.
   */
  today: string;

  /**
   * The label for the "previous" button.
   */
  previous: string;

  /**
   * The label for the "next" button.
   */
  next: string;
}

/**
 * Interface representing the strings used in the week view of the calendar control.
 */
export interface IWeekViewStrings {
  /**
   * The string representing "All Day" in the week view.
   */
  allDay: string;
}

/**
 * Interface representing the strings used in the calendar month component.
 */
export interface ICalendarMonthStrings {
  /**
   * An array of full month names.
   * Example: ["January", "February", "March", ...]
   */
  months: string[];

  /**
   * An array of abbreviated month names.
   * Example: ["Jan", "Feb", "Mar", ...]
   */
  shortMonths: string[];

  /**
   * An array of full day names.
   * Example: ["Sunday", "Monday", "Tuesday", ...]
   */
  days: string[];

  /**
   * An array of abbreviated day names.
   * Example: ["Sun", "Mon", "Tue", ...]
   */
  shortDays: string[];

  /**
   * The string used for the "Go to today" button.
   * Example: "Go to today"
   */
  goToToday: string;
}

/**
 * Interface representing the strings used for selecting a week.
 */
export interface ISelectWeekStrings {
  /**
   * Placeholder text displayed when selecting a week.
   */
  selectWeekPlaceholder: string;
}
