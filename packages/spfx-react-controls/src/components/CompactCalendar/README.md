# CompactCalendar

A small month calendar with event indicator dots and, below it, the list of events for the
selected day. Use it in sidebars, dashboards and narrow web part zones where `CalendarControl`
is too large.

## Features

- Month grid with up to three coloured dots per day for its events.
- Event list for the selected day, sorted by start time, with an "All day" label for full-day
  events.
- Controlled or uncontrolled day selection; today is selected by default.
- Optional toolbar with a **Today** button, a month picker and previous and next buttons
  (`showToolbar`). The default header shows the year and month without navigation buttons.
- Week numbers (ISO), configurable first day of the week and weekend days, outside days and a
  fixed six-week layout.
- Multi-day events appear on every day they span.
- Arrow-key navigation between days.
- Custom header and event renderers.
- Locale-aware month and day formatting. Built-in labels follow `LocalizationProvider` when
  present and can be overridden with `strings`.

## Usage

```tsx
import * as React from 'react';
import { CompactCalendar, type IEvent } from '@spteck/spfx-react-controls';

const events: IEvent[] = [
  {
    id: 'evt-1',
    title: 'Contoso town hall',
    start: '2026-09-15T16:00:00Z',
    end: '2026-09-15T17:00:00Z',
    color: 'blue',
  },
  {
    id: 'evt-2',
    title: 'Security awareness training',
    start: '2026-09-17T09:00:00Z',
    end: '2026-09-18T17:00:00Z',
    hexColor: '#C239B3',
  },
];

export const TeamCalendar: React.FC = () => {
  const [month, setMonth] = React.useState(new Date(2026, 8, 1));

  return (
    <CompactCalendar
      date={month}
      onDateChange={setMonth}
      showToolbar
      events={events}
      withOutsideDays
      onEventClick={(event) => console.log(`Open ${event.title}`)}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/compact-calendar`.

### Controlled selection

```tsx
const [selectedDate, setSelectedDate] = React.useState<Date | null>(new Date(2026, 8, 15));

<CompactCalendar
  date={new Date(2026, 8, 1)}
  events={events}
  selectedDate={selectedDate}
  onSelectedDateChange={setSelectedDate}
  firstDayOfWeek={0}
  withWeekNumbers
  locale="fr-FR"
  eventsHeaderFormat="EEEE d MMMM"
/>;
```

### Custom event rendering

```tsx
<CompactCalendar
  date={new Date(2026, 8, 1)}
  events={events}
  renderEvent={(event, defaultElement) => (
    <a key={event.id} href={event.weblink} target="_blank" rel="noreferrer">
      {defaultElement}
    </a>
  )}
/>
```

## Props

### `CompactCalendar`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `Date` | — | **Required.** Any date in the month to display. Only events that start in this month are shown. |
| `onDateChange` | `(date: Date) => void` | — | Called by the toolbar when the user navigates. Update `date` in response. |
| `selectedDate` | `Date \| null` | — | Selected day (controlled). |
| `defaultSelectedDate` | `Date \| null` | today | Initially selected day (uncontrolled). |
| `onSelectedDateChange` | `(date: Date \| null) => void` | — | Called when the user selects a day. |
| `withWeekNumbers` | `boolean` | `false` | Shows ISO week numbers in the first column. |
| `firstDayOfWeek` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | First day of the week, where 0 is Sunday. |
| `weekendDays` | `number[]` | `[0, 6]` | Day indexes (0–6) styled as weekend days. |
| `consistentWeeks` | `boolean` | `true` | Always renders six weeks. |
| `highlightToday` | `boolean` | `true` | Highlights today's date. |
| `withOutsideDays` | `boolean` | `false` | Shows the days of adjacent months that fill the first and last weeks. |
| `events` | `IEvent[]` | — | Events to display. See [`IEvent`](../calendarControl/README.md#ievent). Events with a duplicate `id` are skipped with a console warning. |
| `onDayClick` | `(date: Date) => void` | — | Called when a day is clicked, after the selection changes. |
| `onEventClick` | `(event: IEvent, e: React.MouseEvent<HTMLElement>) => void` | — | Called when an event in the list is clicked. |
| `onYearClick` | `() => void` | — | Called by the year button in the default header. |
| `showToolbar` | `boolean` | `false` | Replaces the default header with a toolbar (Today, month picker, previous, next). |
| `renderHeader` | `(input: ICompactCalendarRenderHeaderInput) => React.ReactNode` | — | Custom header renderer. Receives `date` and the `defaultHeader` element. Ignored when `showToolbar` is `true`. |
| `renderEvent` | `(event: IEvent, defaultElement: React.ReactNode) => React.ReactNode` | — | Custom renderer for each event in the list. |
| `eventsHeaderFormat` | `string` | `'EEEE, MMMM d'` | date-fns format of the selected-day heading above the event list. |
| `locale` | `string \| Locale` | `LocalizationProvider` locale, then `en-US` | BCP 47 code (for example `fr` or `fr-FR`) or a date-fns `Locale`. Unknown regions fall back to the language, then to `en-US`. |
| `height` | `string \| number` | `'100%'` | Height of the control. |
| `className` | `string` | — | Extra class on the root element. |
| `strings` | `Partial<ICompactCalendarStrings>` | — | Overrides for `noEvents`, `allDay`, `shortDays`, `today`, `previous` and `next`. |

Event colours: `hexColor` takes precedence over the Fluent named `color`; events with neither use
the royal blue palette colour.

## Building blocks

The parts of `CompactCalendar` are exported for custom layouts. `CompactCalendar` computes their
props for you; use them directly only when composing your own calendar.

### `CompactCalendarToolbar`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `currentDate` | `Date` | — | **Required.** Displayed month. |
| `onDateChange` | `(date: Date) => void` | — | **Required.** Called with today, the picked month, or the previous or next month. |
| `todayLabel` | `string` | `'Today'` | Today button label. |
| `previousLabel` | `string` | `'Previous'` | Tooltip of the previous button. |
| `nextLabel` | `string` | `'Next'` | Tooltip of the next button. |

### `CalendarHeader`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `Date` | — | **Required.** Displayed month. |
| `renderHeader` | `(input: { date: Date; defaultHeader: React.ReactNode }) => React.ReactNode` | — | Custom renderer. |
| `onYearClick` | `() => void` | — | Called by the year button. |
| `locale` | `Locale` | `en-US` | date-fns locale for the month label. |

### `CalendarGrid`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `weeks` | `Date[][]` | — | **Required.** Weeks of the month grid. |
| `date` | `Date` | — | **Required.** Displayed month, used to detect outside days. |
| `selectedDate` | `Date \| null` | — | **Required.** Selected day. |
| `today` | `Date` | — | **Required.** Today's date. |
| `orderedShortDays` | `string[]` | — | **Required.** Weekday header labels in display order. |
| `groupedEvents` | `GroupedEvents` | — | **Required.** Events keyed by `yyyy-MM-dd`. |
| `weekendDays` | `number[]` | — | **Required.** Weekend day indexes. |
| `firstDayOfWeek` | `number` | — | **Required.** First day of the week. |
| `highlightToday` | `boolean` | — | **Required.** Highlights today. |
| `withOutsideDays` | `boolean` | — | **Required.** Shows adjacent-month days. |
| `withWeekNumbers` | `boolean` | — | **Required.** Shows week numbers. |
| `onDayClick` | `(date: Date) => void` | — | **Required.** Day click handler. |
| `getEventColor` | `(event: IEvent) => string` | — | **Required.** Returns the dot colour for an event. |
| `locale` | `Locale` | — | date-fns locale for day labels. |

### `EventsList`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `IEvent[]` | — | **Required.** Events to list, already sorted. |
| `header` | `string` | — | **Required.** Heading text. |
| `allDayLabel` | `string` | — | **Required.** Label for full-day events. |
| `noEventsLabel` | `string` | — | **Required.** Text shown when `events` is empty. |
| `onEventClick` | `(event: IEvent, e: React.MouseEvent<HTMLElement>) => void` | — | Event click handler. |
| `renderEvent` | `(event: IEvent, defaultElement: React.ReactNode) => React.ReactNode` | — | Custom event renderer. |
| `getEventColor` | `(event: IEvent) => string` | — | **Required.** Returns the colour bar for an event. |
| `locale` | `Locale` | — | date-fns locale for times. |

### Helpers

- `useCompactCalendarEvents(date: Date, events?: IEvent[]): GroupedEvents` groups the events that
  start in the month of `date` by day (`yyyy-MM-dd`), repeating multi-day events on each day.
- `resolveLocale(locale?: string | Locale): Locale` converts a locale code to a date-fns `Locale`,
  falling back to the language and then to `en-US`.
