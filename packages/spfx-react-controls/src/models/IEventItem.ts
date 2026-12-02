/**
 * IEventItem
 *
 * Shared data shape for all Event card controls (EventCard, EventCardCompact, EventBigCard).
 * Contains only content / display data — no layout, behaviour, or styling props.
 */
export interface IEventItem {
  /** Optional unique identifier */
  id?: string;

  /** Event title */
  title: string;

  /** Category / type label shown above the title (e.g. "CONFERENCE", "WEBINAR") */
  category?: string;

  /** Short description / body text */
  description?: string;

  /** Event start date — ISO string or Date object */
  startDate: string | Date;

  /** Event end date — ISO string or Date object */
  endDate?: string | Date;

  /** When true, displays "All day" instead of a time range */
  isAllDay?: boolean;

  /** Physical venue or "Online" */
  location?: string;

  /** When true, displays a virtual/Teams indicator and enables joinUrl button */
  isVirtual?: boolean;

  /** URL to join a virtual event — shown as a "Join" button when isVirtual is true */
  joinUrl?: string;

  /** Organizer display name */
  organizer?: string;

  /** Image URL */
  imageUrl?: string;

  /** Number of attendees */
  attendees?: number;

  /** Maximum capacity — displayed as "248 / 500" when provided */
  maxAttendees?: number;

  /**
   * Event status.
   * - `'upcoming'`  — no badge shown (implicit)
   * - `'ongoing'`   — warning/success badge
   * - `'past'`      — muted neutral badge
   * - `'cancelled'` — danger red badge
   */
  status?: 'upcoming' | 'ongoing' | 'past' | 'cancelled';
}
