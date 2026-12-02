# CalendarControl

A full-featured calendar component with month, week, and day views, a navigation toolbar, and
per-event custom rendering. Suitable for scheduling applications, event browsers, and SharePoint
calendar web parts. The control displays the events you pass in; it does not load data itself.

## Features

- Month, week and day views with a view switcher.
- Toolbar with a **Today** button, a month, week or day picker (`SelectMonth`, `SelectWeek`,
  `SelectDay`) and previous and next buttons.
- Week and day views show 24 hourly slots and a separate all-day row.
- Event colours from `hexColor`, the Fluent named `color`, or the `category` (meeting,
  appointment, task, deadline, holiday, celebration, reminder, workshop, webinar, conference).
- Optional hover popover with event details (`enableOnHouver`).
- Per-event custom renderers for each view.
- Dates grouped and formatted in the given `locale` and `timeZone`; the first day of the week
  follows the locale unless set.
- Built-in labels follow `LocalizationProvider` when present and can be replaced with `strings`.

## Usage

```tsx
import { CalendarControl, ECalendarViews, type IEvent } from '@spteck/spfx-react-controls';

const events: IEvent[] = [
  {
    id: '1',
    title: 'Team standup',
    start: '2026-09-15T08:00:00Z',
    end: '2026-09-15T08:30:00Z',
    category: 'Meeting',
    enableOnHouver: true,
  },
  {
    id: '2',
    title: 'Product review',
    start: '2026-09-17T13:00:00Z',
    end: '2026-09-17T14:00:00Z',
    location: 'Contoso HQ, Room 4.12',
    hexColor: '#107C10',
  },
  {
    id: '3',
    title: 'Contoso hackathon',
    start: '2026-09-21T00:00:00Z',
    end: '2026-09-22T23:59:00Z',
    isFullDay: true,
    color: 'purple',
  },
];

<CalendarControl
  events={events}
  defaultDate={new Date(2026, 8, 1)}
  defaultView={ECalendarViews.Month}
  height={700}
  onDaySlotClick={(date) => console.log('Day clicked', date)}
  onViewChange={(view) => console.log('View changed', view)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/calendar-control`.

### Week view with navigation callbacks

```tsx
export function MyCalendar() {
  return (
    <CalendarControl
      events={events}
      defaultView={ECalendarViews.Week}
      locale="en-GB"
      timeZone="Europe/London"
      firstDayOfWeek={1}
      onWeekChange={(weekStart) => console.log('Week starting', weekStart)}
      onMonthChange={(month) => console.log('Month', month)}
      onDayChange={(day) => console.log('Day', day)}
    />
  );
}
```

### Custom event rendering

Each event can provide its own renderer per view. The returned element receives the calendar's
layout class name.

```tsx
const customEvents: IEvent[] = events.map((event) => ({
  ...event,
  onRenderInMonthView: (e) => (
    <div style={{ padding: '2px 4px', borderRadius: 4, fontSize: 12 }}>{e.title}</div>
  ),
}));

<CalendarControl events={customEvents} />;
```

### Loading Outlook events from Microsoft Graph

The control does not call Microsoft Graph itself. This example loads the signed-in user's events
with the SPFx context from `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)).
`GET /me/calendarView` needs the `Calendars.ReadBasic` delegated permission.

```tsx
import * as React from 'react';
import { CalendarControl, useSPFxContext, type IEvent } from '@spteck/spfx-react-controls';

interface IGraphEvent {
  id: string;
  subject: string;
  isAllDay: boolean;
  start: { dateTime: string };
  end: { dateTime: string };
  location?: { displayName?: string };
  webLink: string;
}

export const OutlookCalendar: React.FC = () => {
  const context = useSPFxContext();
  const [events, setEvents] = React.useState<IEvent[]>([]);

  React.useEffect(() => {
    context?.msGraphClientFactory
      .getClient('3')
      .then((client) =>
        client
          .api('/me/calendarView')
          .query({ startDateTime: '2026-09-01T00:00:00Z', endDateTime: '2026-10-01T00:00:00Z' })
          .select('id,subject,isAllDay,start,end,location,webLink')
          .top(100)
          .get(),
      )
      .then((response: { value: IGraphEvent[] }) => {
        setEvents(
          response.value.map((event) => ({
            id: event.id,
            title: event.subject,
            // Graph returns UTC date-times without an offset when no Prefer header is sent.
            start: `${event.start.dateTime}Z`,
            end: `${event.end.dateTime}Z`,
            isFullDay: event.isAllDay,
            location: event.location?.displayName,
            weblink: event.webLink,
            enableOnHouver: true,
          })),
        );
      })
      .catch((error) => console.error(error));
  }, [context]);

  return <CalendarControl events={events} defaultDate={new Date(2026, 8, 1)} />;
};
```

## Requirements

- The event details popover (`enableOnHouver: true`) renders Iconify icons (`ph:users-three`,
  `mingcute:time-line`, `mingcute:location-line`) through `@iconify/react`, which downloads them
  from the public Iconify API (`api.iconify.design`) at runtime. Without access to that API the
  popover shows no icons.

## Props

### `CalendarControl`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `IEvent[]` | — | **Required.** Events to display. |
| `defaultDate` | `Date` | today | Date shown when the control mounts. |
| `defaultView` | `ECalendarViews` | `ECalendarViews.Month` | Initial view. Changing this prop switches the view. |
| `locale` | `string \| Locale` | `LocalizationProvider` locale, then `en-US` | BCP 47 code (for example `fr` or `fr-FR`) or a date-fns `Locale`. Unknown regions fall back to the language, then to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used to group and format events. |
| `firstDayOfWeek` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | locale preference, otherwise `0` | First day of the week, where 0 is Sunday. |
| `height` | `number` | `800` | Height in px of the month, week and day views. The type also allows `string`, but the value is used as a number. |
| `theme` | `Theme` | — | Fluent UI theme. When set, the control is wrapped in its own `FluentProvider`. |
| `onMonthChange` | `(date: Date) => void` | — | Called when the month changes through the month picker or the previous and next buttons in month view. |
| `onWeekChange` | `(date: Date) => void` | — | Called when the week changes through the week picker or the previous and next buttons in week view. |
| `onDayChange` | `(date: Date) => void` | — | Called when the day changes through the day picker, the previous and next buttons in day view, or the **Today** button. |
| `onViewChange` | `(view: string) => void` | — | Called with `'month'`, `'week'` or `'day'` when the user switches views. |
| `onDaySlotClick` | `(date: Date) => void` | — | Called when a day cell is clicked in month view. |
| `strings` | `IStrings` | library calendar strings | Complete set of calendar strings (toolbar, views, popover, pickers). |

`onNext` and `onPrev` are declared in `ICalendarControlProps` but are not called; use
`onMonthChange`, `onWeekChange` and `onDayChange` instead.

## Types

### `IEvent`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique identifier. |
| `title` | `string` | — | **Required.** Event title. |
| `start` | `string` | — | **Required.** Start as an ISO 8601 string. |
| `end` | `string` | — | **Required.** End as an ISO 8601 string. |
| `isFullDay` | `boolean` | — | Whether the event spans the whole day. |
| `category` | `string` | — | Category, shown as a badge in the popover and used for the colour when `hexColor` and `color` are not set. |
| `color` | `AvatarNamedColor` | — | Fluent named colour, for example `'blue'` or `'purple'`. |
| `hexColor` | `string` | — | Hex colour, for example `'#C239B3'`. Takes precedence over `color`. |
| `location` | `string` | — | Location shown in the popover. |
| `attendees` | `IAttendee[]` | — | Attendees shown as an avatar group in the popover. |
| `weblink` | `string` | — | URL opened in a new tab by the popover's details button. |
| `enableOnHouver` | `boolean` | — | Shows the event details popover on hover. |
| `onRenderInMonthView` | `(event: IEvent) => JSX.Element` | — | Custom renderer in month view. |
| `onRenderInWeekView` | `(event: IEvent) => JSX.Element` | — | Custom renderer in week view. |
| `onRenderInDayView` | `(event: IEvent) => JSX.Element` | — | Custom renderer in day view. |
| `className` | `string` | — | Extra class on the default month-view event card. |
| `description` | `string` | — | Event body. Not rendered by `CalendarControl`. |
| `importance` | `string` | — | Importance, for example `'high'`. Not rendered. |
| `isOrganizer` | `boolean` | — | Whether the current user organizes the event. Not rendered. |
| `sensitivity` | `string` | — | Sensitivity, for example `'private'`. Not rendered. |
| `type` | `string` | — | Event type, for example `'occurrence'`. Not rendered. |
| `isOnlineMeeting` | `boolean` | — | Whether the event is an online meeting. Not rendered. |
| `imageUrl` | `string` | — | Event image URL. Not rendered by `CalendarControl`. |

### `IAttendee`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique identifier. |
| `name` | `string` | — | **Required.** Display name. |
| `email` | `string` | — | **Required.** Email address. |
| `role` | `string` | — | Role, for example `'required'` or `'optional'`. |
| `imageUrl` | `string` | — | Profile image URL. |

### `ECalendarViews`

`ECalendarViews.Day` (`'day'`), `ECalendarViews.Week` (`'week'`), `ECalendarViews.Month` (`'month'`).

## Notes

- Supports day, week, and month views with previous and next navigation.
- All-day events are displayed in a separate row at the top of the day and week views.
- In month view only the days of the displayed month show events.
- For recurring events, expand them into individual `IEvent` instances before passing them to
  the component, for example with the Graph `calendarView` endpoint.
- The module also exports `ICalendarDay`, `IEventColors`, `IStrings`,
  `defaultCalendarControlStrings` and the internal hooks `useCalendar`, `useCalendarStyles`,
  `useDayViewStyles`, `useUtils` and `useWeekViewStyles`.
