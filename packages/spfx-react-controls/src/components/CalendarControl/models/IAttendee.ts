export interface IAttendee {
    /** Unique identifier for the attendee */
    id: string;
    /** Display name of the attendee */
    name: string;
    /** Email address of the attendee */
    email: string;
    /** Role of the attendee (e.g. 'required', 'optional', 'resource') */
    role?: string;
    /** URL of the attendee's profile image */
    imageUrl?: string;
}