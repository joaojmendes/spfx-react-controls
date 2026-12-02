# EventMiniList

A compact vertical list of `EventMiniCard` rows with an optional heading and a built-in empty
state. Use it for "Upcoming events" widgets in sidebars and dashboards.

## Features

- Renders each event as an `EventMiniCard` (month and day block, title, weekday and time).
- Items are shown in the order you pass them.
- Optional heading above the list.
- Empty state with a calendar icon, title and description when `items` is empty.
- Click handler receives the clicked event item.

## Usage

```tsx
import { EventMiniList } from '@spteck/spfx-react-controls';

<EventMiniList
  title="Upcoming events"
  items={[
    {
      id: 'evt-101',
      title: 'Contoso town hall',
      startDate: '2026-09-15T16:00:00Z',
      endDate: '2026-09-15T17:00:00Z',
    },
    {
      id: 'evt-102',
      title: 'Power Platform lunch and learn',
      startDate: '2026-09-17T12:00:00Z',
      endDate: '2026-09-17T13:00:00Z',
    },
    {
      id: 'evt-103',
      title: 'Company holiday',
      startDate: '2026-09-25',
      isAllDay: true,
    },
  ]}
  onClick={(item) => console.log(`Open ${item.title}`)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-mini-list`.

### Empty state

```tsx
<EventMiniList
  items={[]}
  emptyStateTitle="Nothing scheduled"
  emptyStateDescription="New events from the Contoso events calendar will appear here."
/>
```

## Props

### `EventMiniList`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IEventItem[]` | — | **Required.** Events to display. See [`IEventItem`](../EventCard/README.md#ieventitem). |
| `title` | `string` | — | Heading rendered above the list. |
| `maxWidth` | `string \| number` | `400` | Maximum width of the list. Numbers are treated as px. |
| `locale` | `string` | browser locale | Locale code used for date and time formatting, for example `en-GB`. |
| `onClick` | `(item: IEventItem, ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when an event title is clicked. |
| `emptyStateTitle` | `string` | `'No upcoming events'` | Empty-state title. |
| `emptyStateDescription` | `string` | `'There are no scheduled events to display.'` | Empty-state description. |
| `className` | `string` | — | Extra class on the root element. |

`timeZone` is part of `IEventMiniListProps` and is passed to each `EventMiniCard`, where it
currently has no effect.
