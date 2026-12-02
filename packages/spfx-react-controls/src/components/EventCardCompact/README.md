# EventCardCompact

A horizontal event card with a narrow image or date panel on one side and the title and meta
details on the other. Use it in lists, sidebars and agenda views where vertical space is limited.

## Features

- Three variants: `default` (rounded card with shadow), `flat` (no border or shadow, bottom
  divider, highlighted on hover) and `overlay` (full-bleed background image with text on a
  gradient).
- Side panel on the left or right showing the image with a date badge, or a brand-coloured panel
  when there is no image.
- `leftPanelContent="time"` replaces the date badge with the weekday and start time (or "All day"),
  for agenda layouts that already show the date in a group header.
- Meta rows for date and time, location, organizer and attendees, with a **Join** button for
  virtual events that have a `joinUrl`.
- Status badge and an add-to-calendar action that downloads an `.ics` file.
- The description is hidden on viewports 480 px wide or narrower.
- Optional link or click handler; the card becomes focusable and responds to Enter and Space.

## Usage

```tsx
import { EventCardCompact } from '@spteck/spfx-react-controls';

<EventCardCompact
  item={{
    id: 'evt-002',
    title: 'SharePoint site owners office hours',
    category: 'TRAINING',
    startDate: '2026-09-22T13:00:00Z',
    endDate: '2026-09-22T14:00:00Z',
    location: 'Microsoft Teams',
    isVirtual: true,
    joinUrl: 'https://teams.microsoft.com/l/meetup-join/contoso-office-hours',
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/office-hours.jpg',
  }}
  linkUrl="https://contoso.sharepoint.com/sites/events/SitePages/Office-Hours.aspx"
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-card-compact`.

### Agenda row with time panel

```tsx
<EventCardCompact
  variant="flat"
  leftPanelContent="time"
  imageWidth={130}
  height={130}
  showDescription
  showOrganizer
  item={{
    title: 'Viva Engage community call',
    description: 'Monthly update for Contoso community managers.',
    startDate: new Date('2026-10-07T15:30:00Z'),
    endDate: new Date('2026-10-07T16:30:00Z'),
    location: 'Contoso HQ, Room 2.14',
    organizer: 'Isaiah Langer',
  }}
  onClick={() => console.log('Open event details')}
/>
```

## Props

### `EventCardCompact`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `IEventItem` | — | **Required.** Event data to render. See [`IEventItem`](../EventCard/README.md#ieventitem). |
| `variant` | `'default' \| 'flat' \| 'overlay'` | `'default'` | Visual treatment. `overlay` uses `imageUrl` as a full-bleed background. |
| `imagePosition` | `'left' \| 'right'` | `'left'` | Side of the image or date panel. Not used by the `overlay` variant. |
| `imageWidth` | `number` | `120` | Width in px of the image or date panel. |
| `height` | `number` | — | Minimum card height in px. The `overlay` variant uses `120` when omitted. |
| `leftPanelContent` | `'date' \| 'time'` | `'date'` | `date` shows the weekday, day and month; `time` shows the weekday and start time, or "All day". |
| `linkUrl` | `string` | — | Opens this URL in a new tab when the card or title is clicked. Takes precedence over `onClick`. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when the card or title is clicked and no `linkUrl` is set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour to the category label and, in the `default` variant, to the border. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used for the date and time in the meta rows. The date badge and time panel use the browser time zone. |
| `headlineLines` | `number` | `2` | Maximum number of title lines before truncation. |
| `descriptionLines` | `number` | `1` | Maximum number of description lines before truncation. |
| `showDescription` | `boolean` | `false` | Shows the description. |
| `showMeta` | `boolean` | `true` | Shows the meta rows. |
| `showLocation` | `boolean` | `true` | Shows the location row. |
| `showOrganizer` | `boolean` | `false` | Shows the organizer. |
| `showAttendees` | `boolean` | `false` | Shows the attendee count. |
| `showStatus` | `boolean` | `true` | Shows the status badge. |
| `showAddToCalendar` | `boolean` | `true` | Shows the action that downloads the event as an `.ics` file. Hidden when `startDate` is not a valid date. |
| `maxWidth` | `string \| number` | `'100%'` | Maximum card width. |
| `className` | `string` | — | Extra class on the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`IEventCardCompactProps` extends `IBaseProps`; of the inherited props only `className`, `styles`,
`maxWidth` and `height` are applied.
