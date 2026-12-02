# EventFeed

A multi-layout event feed that renders a collection of events with `EventCard`, `EventBigCard`,
`EventCardCompact` or `EventMiniCard`, depending on the layout and the measured container width.
Use it for events web parts where editors pick the layout.

## Features

- Nine layouts: `grid`, `list`, `filmstrip`, `marquee`, `carousel`, `feature`, `masonry`, `agenda`
  and `minilist` (see [Layouts](#layouts)).
- Measures its own width and switches to compact cards in narrow containers.
- Optional fixed `height` that turns the feed into a scrollable region.
- Drag-and-drop reordering (pointer and keyboard) for the `grid`, `list`, `masonry` and `feature`
  layouts.
- Card display options (`showDescription`, `showMeta`, `showLocation`, `showOrganizer`,
  `showAttendees`, `showStatus`, `headlineLines`, `descriptionLines`) are forwarded to every card.
- Each item's `linkUrl` opens in a new tab when its card is clicked.

## Usage

```tsx
import { EventFeed, type IEventFeedItem } from '@spteck/spfx-react-controls';

const items: IEventFeedItem[] = [
  {
    id: 'evt-201',
    title: 'Contoso Innovation Summit 2026',
    category: 'CONFERENCE',
    description: 'Keynotes and labs on Microsoft 365 Copilot and SharePoint Embedded.',
    startDate: '2026-11-18T08:30:00Z',
    endDate: '2026-11-19T17:00:00Z',
    location: 'Contoso HQ, Redmond',
    organizer: 'Patti Fernandez',
    attendees: 420,
    maxAttendees: 600,
    imageUrl: 'https://contoso.sharepoint.com/sites/events/SiteAssets/innovation-summit.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/events/SitePages/Innovation-Summit.aspx',
  },
  {
    id: 'evt-202',
    title: 'Viva Engage community call',
    category: 'WEBINAR',
    startDate: '2026-10-07T15:30:00Z',
    endDate: '2026-10-07T16:30:00Z',
    isVirtual: true,
    joinUrl: 'https://teams.microsoft.com/l/meetup-join/contoso-viva-engage',
    organizer: 'Isaiah Langer',
  },
];

<EventFeed layout="grid" items={items} />;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-feed`.

### Agenda with a fixed height

```tsx
<EventFeed layout="agenda" items={items} height={600} showDescription showOrganizer />
```

### Drag-and-drop reordering

```tsx
import * as React from 'react';
import { EventFeed, type IEventFeedItem } from '@spteck/spfx-react-controls';

export const ReorderableEvents: React.FC<{ initialItems: IEventFeedItem[] }> = ({ initialItems }) => {
  const [items, setItems] = React.useState(initialItems);

  return <EventFeed layout="list" items={items} draggable onItemsReorder={setItems} />;
};
```

## Layouts

| Layout | Rendering |
| --- | --- |
| `grid` | Responsive grid of `EventCard` (every fourth card uses the overlay variant). Below 480 px: a single column of `EventCardCompact`. |
| `list` | Vertical list of flat `EventCardCompact` cards. |
| `filmstrip` | Horizontally scrollable strip of `EventCard` with scroll snapping. |
| `marquee` | Auto-scrolling strip that pauses on hover. `vertical` uses `EventCardCompact`; `horizontal` uses `EventCard`. |
| `carousel` | Carousel of `EventCard`: three per view, two below 768 px, one below 480 px. |
| `feature` | Groups of six on a seven-column grid, alternating an overlay `EventBigCard` with two `EventCard`s per row. Below 576 px: a list of `EventCardCompact`. |
| `masonry` | Column layout where cards keep their natural height; every fourth card is an overlay `EventBigCard`. Below 480 px: a single column of compact cards. |
| `agenda` | Events sorted by start date and grouped by day, with "Today", "Tomorrow" or a formatted date as group header. Uses `EventCardCompact` with a time panel. |
| `minilist` | Vertical list of `EventMiniCard` rows for narrow sidebars. |

## Props

### `EventFeed`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IEventFeedItem[]` | — | **Required.** Events to display. Each item needs a unique `id`. |
| `layout` | `EventFeedLayout` | `'grid'` | Layout variant. See [Layouts](#layouts). |
| `marqueeDirection` | `'vertical' \| 'horizontal'` | `'vertical'` | Scroll direction of the `marquee` layout. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. |
| `timeZone` | `string` | browser time zone | IANA time zone forwarded to the cards. |
| `height` | `number \| string` | — | Fixed height of the feed (for example `600` or `'60vh'`). The feed becomes a vertical scroll region. |
| `headlineLines` | `number` | card default | Maximum title lines for each card. |
| `descriptionLines` | `number` | card default | Maximum description lines for each card. |
| `showDescription` | `boolean` | card default | Shows the description on each card. `EventCardCompact` hides it unless this is `true`. |
| `showMeta` | `boolean` | card default | Shows the meta rows on each card. |
| `showLocation` | `boolean` | card default | Shows the location row. |
| `showOrganizer` | `boolean` | card default | Shows the organizer. `EventCardCompact` hides it unless this is `true`. |
| `showAttendees` | `boolean` | card default | Shows the attendee count. `EventCardCompact` hides it unless this is `true`. |
| `showStatus` | `boolean` | card default | Shows the status badge. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Forwarded to every card. Not called for items that have a `linkUrl`. |
| `draggable` | `boolean` | `false` | Enables drag-and-drop reordering in the `grid`, `list`, `masonry` and `feature` layouts. |
| `onItemsReorder` | `(reorderedItems: IEventFeedItem[]) => void` | — | Called after a drop with the full reordered array. |
| `className` | `string` | — | Extra class on the feed root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the feed root. |

`IEventFeedProps` extends `IBaseProps`; of the inherited props only `className` and `styles` are
applied (`height` is redefined above).

## Types

### `IEventFeedItem`

Extends [`IEventItem`](../EventCard/README.md#ieventitem) with:

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique key, used as the React key and for drag-and-drop. |
| `linkUrl` | `string` | — | URL opened in a new tab when the card is clicked. |

### `EventFeedLayout`

`'grid' | 'list' | 'filmstrip' | 'marquee' | 'carousel' | 'feature' | 'masonry' | 'agenda' | 'minilist'`
