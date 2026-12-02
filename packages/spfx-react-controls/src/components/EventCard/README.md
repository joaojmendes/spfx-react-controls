# EventCard

A vertical event card with an image (or brand-coloured panel) on top, a date badge, and the event
title, description and meta details below. Use it for event tiles in grids, filmstrips and
carousels. All content comes from a single `IEventItem` object.

## Features

- Two variants: `default` (16:9 image on top, content below) and `overlay` (full-bleed image with
  the content on a gradient).
- Date badge (weekday, day, month) over the image, or on a brand-coloured panel when there is no
  image.
- Meta rows for date and time, location, organizer and attendee count. Virtual events with a
  `joinUrl` show a **Join** button that opens the link in a new tab.
- Status badge for `ongoing` (Live), `cancelled` (Cancelled) and `past` (Overdue) events.
- Add-to-calendar action that downloads the event as an `.ics` file.
- Optional link or click handler; the card becomes focusable and responds to Enter and Space.
- Date and time formatting follow `locale` and `timeZone`. Built-in labels follow
  `LocalizationProvider` when present (English by default).

## Usage

```tsx
import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    id: 'evt-001',
    title: 'Microsoft 365 Community Day',
    category: 'CONFERENCE',
    description: 'A day of sessions on SharePoint, Teams and Viva for the Contoso intranet team.',
    startDate: '2026-09-15T09:00:00Z',
    endDate: '2026-09-15T17:00:00Z',
    location: 'Contoso HQ, Building 4',
    organizer: 'Megan Bowen',
    attendees: 248,
    maxAttendees: 500,
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/community-day.jpg',
  }}
  linkUrl="https://contoso.sharepoint.com/sites/events/SitePages/Community-Day.aspx"
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-card`.

### Overlay variant with a virtual event

```tsx
<EventCard
  variant="overlay"
  item={{
    title: 'Copilot adoption webinar',
    category: 'WEBINAR',
    startDate: new Date('2026-10-02T14:00:00Z'),
    endDate: new Date('2026-10-02T15:00:00Z'),
    isVirtual: true,
    joinUrl: 'https://teams.microsoft.com/l/meetup-join/contoso-copilot-webinar',
    organizer: 'Adele Vance',
    status: 'ongoing',
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/copilot-webinar.jpg',
  }}
  onClick={() => console.log('Card clicked')}
/>
```

### Hiding parts of the card

```tsx
import { EventCard, type IEventItem } from '@spteck/spfx-react-controls';

const item: IEventItem = {
  title: 'Quarterly all-hands',
  startDate: '2026-11-05T16:00:00Z',
  endDate: '2026-11-05T17:00:00Z',
  location: 'Contoso HQ, Auditorium',
  organizer: 'Lidia Holloway',
};

<EventCard
  item={item}
  showDescription={false}
  showOrganizer={false}
  showAttendees={false}
  showAddToCalendar={false}
/>
```

## Props

### `EventCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `IEventItem` | — | **Required.** Event data to render. See [`IEventItem`](#ieventitem). |
| `variant` | `'default' \| 'overlay'` | `'default'` | `default` stacks a 16:9 image above the content; `overlay` renders the content over a full-bleed image (minimum height 280 px). |
| `linkUrl` | `string` | — | Opens this URL in a new tab when the card or title is clicked. Takes precedence over `onClick`. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when the card or title is clicked and no `linkUrl` is set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour to the card border and category label. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used for the date and time in the meta rows. The date badge uses the browser time zone. |
| `headlineLines` | `number` | `2` | Maximum number of title lines before truncation. |
| `descriptionLines` | `number` | `3` | Maximum number of description lines before truncation. |
| `showDescription` | `boolean` | `true` | Shows the description. |
| `showMeta` | `boolean` | `true` | Shows the meta rows (date and time, location, organizer, attendees). |
| `showLocation` | `boolean` | `true` | Shows the location row. |
| `showOrganizer` | `boolean` | `true` | Shows the organizer. |
| `showAttendees` | `boolean` | `true` | Shows the attendee count. |
| `showStatus` | `boolean` | `true` | Shows the status badge. |
| `showAddToCalendar` | `boolean` | `true` | Shows the top-right action that downloads the event as an `.ics` file. Hidden when `startDate` is not a valid date. |
| `maxWidth` | `string \| number` | `280` | Maximum card width. |
| `className` | `string` | — | Extra class on the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`IEventCardProps` extends `IBaseProps`; of the inherited props only `className`, `styles` and
`maxWidth` are applied. `imageHeight` is declared but not used: the image area always uses a 16:9
ratio.

## Types

### `IEventItem`

Shared data shape for `EventCard`, `EventCardCompact`, `EventBigCard`, `EventMiniCard`,
`EventMiniList` and `EventFeed`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | Optional identifier. Used in the `.ics` UID. |
| `title` | `string` | — | **Required.** Event title. |
| `category` | `string` | — | Label shown above the title, for example `CONFERENCE`. |
| `description` | `string` | — | Body text. |
| `startDate` | `string \| Date` | — | **Required.** Start date as an ISO string or `Date`. |
| `endDate` | `string \| Date` | — | End date. Shown as a time range when set. |
| `isAllDay` | `boolean` | — | Shows "All day" instead of a time range. |
| `location` | `string` | — | Venue. For virtual events, falls back to "Online" when omitted. |
| `isVirtual` | `boolean` | — | Shows a video icon and enables the **Join** button when `joinUrl` is set. |
| `joinUrl` | `string` | — | Meeting URL opened by the **Join** button. |
| `organizer` | `string` | — | Organizer display name. |
| `imageUrl` | `string` | — | Image URL. |
| `attendees` | `number` | — | Number of attendees. |
| `maxAttendees` | `number` | — | Capacity. Shown as `248 / 500` together with `attendees`. |
| `status` | `'upcoming' \| 'ongoing' \| 'past' \| 'cancelled'` | — | `ongoing` shows a green "Live" badge, `cancelled` a red "Cancelled" badge, `past` an "Overdue" warning badge; `upcoming` shows no badge. |
