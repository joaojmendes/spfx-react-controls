# EventMiniCard

A single-line event row with a small month and day block on the left and the title and time on
the right. Use it in narrow sidebars and dashboard widgets; `EventMiniList` renders a list of these
rows.

## Features

- Left block shows the month and day in white over the event image, or over a brand-coloured
  panel when there is no image.
- Time label with the full weekday and the start and end time (for example
  `Tuesday 9:00 AM – 10:00 AM`), or "All day".
- Title truncated to `headlineLines` lines.
- When `linkUrl` or `onClick` is set, the title renders as a link.

## Usage

```tsx
import { EventMiniCard } from '@spteck/spfx-react-controls';

<EventMiniCard
  item={{
    id: 'evt-004',
    title: 'Microsoft Teams Premium training',
    startDate: '2026-09-15T09:00:00Z',
    endDate: '2026-09-15T10:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/teams-training.jpg',
  }}
  linkUrl="https://contoso.sharepoint.com/sites/events/SitePages/Teams-Training.aspx"
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-mini-card`.

## Props

### `EventMiniCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `IEventItem` | — | **Required.** Event data. Uses `title`, `startDate`, `endDate`, `isAllDay` and `imageUrl`. See [`IEventItem`](../EventCard/README.md#ieventitem). |
| `linkUrl` | `string` | — | Opens this URL in a new tab when the title is clicked. Takes precedence over `onClick`. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when the title is clicked and no `linkUrl` is set. |
| `headlineLines` | `number` | `1` | Maximum number of title lines before truncation. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |
| `className` | `string` | — | Extra class on the root element. |

`timeZone` is part of `IEventMiniCardProps` but currently has no effect: dates and times are shown
in the browser time zone.
