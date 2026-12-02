# EventBigCard

A large, horizontal event card with a wide image (or date panel) on the left and the title,
description and meta details on the right. Use it to feature a highlighted event, for example at
the top of an events page or as the lead item in a feed.

## Features

- Two variants: `default` (image or date panel on the left, content on the right) and `overlay`
  (full-bleed image with a large date badge at the top and the content on a gradient).
- Large date badge (weekday, day, month) over the image, or on a brand-coloured panel when there
  is no image.
- Meta rows for date and time, location, organizer and attendee count, with a **Join** button for
  virtual events that have a `joinUrl`.
- Status badge and an add-to-calendar action that downloads an `.ics` file.
- Optional link or click handler; the card becomes focusable and responds to Enter and Space.

## Usage

```tsx
import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  item={{
    id: 'evt-003',
    title: 'Contoso Innovation Summit 2026',
    category: 'CONFERENCE',
    description:
      'Two days of keynotes and hands-on labs on Microsoft 365 Copilot, SharePoint Embedded and Power Platform.',
    startDate: '2026-11-18T08:30:00Z',
    endDate: '2026-11-19T17:00:00Z',
    location: 'Contoso HQ, Redmond',
    organizer: 'Patti Fernandez',
    attendees: 420,
    maxAttendees: 600,
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/innovation-summit.jpg',
  }}
  linkUrl="https://contoso.sharepoint.com/sites/events/SitePages/Innovation-Summit.aspx"
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-big-card`.

### Overlay variant

```tsx
<EventBigCard
  variant="overlay"
  cardHeight={400}
  headlineLines={2}
  descriptionLines={3}
  item={{
    title: 'Global hackathon kick-off',
    category: 'HACKATHON',
    description: 'Form teams and pick a challenge for this year\'s Contoso hackathon.',
    startDate: new Date('2026-10-12T09:00:00Z'),
    isAllDay: true,
    location: 'Contoso Lisbon office',
    status: 'ongoing',
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/hackathon.jpg',
  }}
/>
```

## Props

### `EventBigCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `IEventItem` | — | **Required.** Event data to render. See [`IEventItem`](../EventCard/README.md#ieventitem). |
| `variant` | `'default' \| 'overlay'` | `'default'` | `default` places the image or date panel on the left; `overlay` renders the content over a full-bleed image. |
| `imageWidth` | `number` | `320` | Width in px of the image or date panel in the `default` variant. |
| `cardHeight` | `number` | `340` | Card height in px. Fixed height in the `default` variant; minimum height in the `overlay` variant. |
| `linkUrl` | `string` | — | Opens this URL in a new tab when the card or title is clicked. Takes precedence over `onClick`. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when the card or title is clicked and no `linkUrl` is set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour to the card border and category label. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used for the date and time in the meta rows. The date badge uses the browser time zone. |
| `headlineLines` | `number` | — | Maximum number of title lines. Not clamped when omitted. |
| `descriptionLines` | `number` | — | Maximum number of description lines. Not clamped when omitted. |
| `showDescription` | `boolean` | `true` | Shows the description. |
| `showMeta` | `boolean` | `true` | Shows the meta rows. |
| `showLocation` | `boolean` | `true` | Shows the location row. |
| `showOrganizer` | `boolean` | `true` | Shows the organizer. |
| `showAttendees` | `boolean` | `true` | Shows the attendee count. |
| `showStatus` | `boolean` | `true` | Shows the status badge. |
| `showAddToCalendar` | `boolean` | `true` | Shows the top-right action that downloads the event as an `.ics` file. Hidden when `startDate` is not a valid date. |
| `maxWidth` | `string \| number` | `'100%'` | Maximum card width. |
| `className` | `string` | — | Extra class on the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`IEventBigCardProps` extends `IBaseProps`; of the inherited props only `className`, `styles` and
`maxWidth` are applied.
