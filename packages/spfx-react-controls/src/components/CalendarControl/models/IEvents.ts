import { AvatarNamedColor } from "@fluentui/react-components";
import { IAttendee } from "./IAttendee";

export interface IEvent {
  /** Unique identifier for the event */
  id: string;
  /** Display title of the event */
  title: string;
  /** Start date/time as an ISO 8601 string */
  start: string;
  /** End date/time as an ISO 8601 string */
  end: string;
  /** Whether the event spans the entire day */
  isFullDay?: boolean;
  /** List of attendees for the event */
  attendees?: IAttendee[];
  /** Category or tag for the event (e.g. 'meeting', 'focus') */
  category?: string;
  /** Detailed description or body of the event */
  description?: string;
  /** Location where the event takes place */
  location?: string;
  /** Importance level of the event (e.g. 'low', 'normal', 'high') */
  importance?: string;
  /** Whether the current user is the organizer of the event */
  isOrganizer?: boolean;
  /** Sensitivity classification (e.g. 'normal', 'private', 'confidential') */
  sensitivity?: string;
  /** Event type identifier (e.g. 'singleInstance', 'occurrence') */
  type?: string;
  /** Whether the event is an online meeting */
  isOnlineMeeting?: boolean;
  /** Custom render callback for the event in the month view */
  onRenderInMonthView?: (event: IEvent) => JSX.Element;
  /** Custom render callback for the event in the week view */
  onRenderInWeekView?: (event: IEvent) => JSX.Element;
  /** Custom render callback for the event in the day view */
  onRenderInDayView?: (event: IEvent) => JSX.Element;
  /** Whether to enable the hover interaction for the event */
  enableOnHouver?: boolean;
  /** URL of an image to display with the event */
  imageUrl?: string;
  /** Web link to the event source (e.g. Outlook web URL) */
  weblink?: string;
  /** Named color for the event indicator */
  color?: AvatarNamedColor;
  /** Hex color string (e.g. '#FF5733') — takes precedence over `color` */
  hexColor?: string;
  /** Optional CSS class name for custom styling */
  className?: string;

}