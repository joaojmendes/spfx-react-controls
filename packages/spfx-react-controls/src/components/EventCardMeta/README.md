# EventCardMeta

The meta block used inside the event cards: a date and time row, a location row, and an organizer
and attendees row. Use it to build custom event layouts that match `EventCard`,
`EventCardCompact` and `EventBigCard`.

## Features

- Date and time row formatted with `locale` and `timeZone`, for example `Tue, Sep 15 · 9:00 AM –
  5:00 PM`, or "All day" when `isAllDay` is set.
- Location row with a location icon, or a video icon for virtual events. Virtual events without a
  `location` show "Online".
- **Join** button for virtual events with a `joinUrl`; it opens the link in a new tab without
  triggering parent click handlers.
- Organizer and attendee count (`248 / 500 attending` when `maxAttendees` is set), each with a
  tooltip.
- `isOverlay` switches text and icons to white for use on images.

## Usage

```tsx
import { EventCardMeta } from '@spteck/spfx-react-controls';

<EventCardMeta
  startDate="2026-09-15T16:00:00Z"
  endDate="2026-09-16T00:00:00Z"
  location="Microsoft Teams"
  isVirtual
  joinUrl="https://teams.microsoft.com/l/meetup-join/contoso-community-day"
  organizer="Megan Bowen"
  attendees={248}
  maxAttendees={500}
  locale="en-US"
  timeZone="America/Los_Angeles"
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-card-meta`.

## Props

### `EventCardMeta`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `startDate` | `string \| Date` | — | **Required.** Event start, as an ISO string or `Date`. |
| `endDate` | `string \| Date` | — | Event end. Adds the end time to the time label. |
| `isAllDay` | `boolean` | `false` | Shows "All day" instead of a time. |
| `location` | `string` | — | Venue shown in the location row. |
| `isVirtual` | `boolean` | `false` | Shows a video icon, falls back to "Online" when `location` is empty, and enables the **Join** button. |
| `joinUrl` | `string` | — | URL opened by the **Join** button. Only used when `isVirtual` is `true`. |
| `organizer` | `string` | — | Organizer display name. |
| `attendees` | `number` | — | Number of attendees. |
| `maxAttendees` | `number` | — | Capacity, shown after `attendees`. |
| `showLocation` | `boolean` | `true` | Shows the location row. |
| `showOrganizer` | `boolean` | `true` | Shows the organizer. |
| `showAttendees` | `boolean` | `true` | Shows the attendee count. |
| `isOverlay` | `boolean` | `false` | Renders white text and icons for dark or image backgrounds. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used for date and time formatting. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `React.CSSProperties` | — | Inline styles on the root element. |

`status` and `showStatus` are part of `IEventCardMetaProps` but are not rendered by this component;
the event cards render the status badge themselves.
