# SelectTime

A circular menu button that shows the selected time and opens a scrollable list of time slots.
Use it for meeting or reminder times where a fixed set of increments is enough. `OptionTime`, the
slot list inside the popover, is exported as well.

## Features

- Time slots from `startHour` to `endHour` in steps of `increment` minutes.
- 12-hour or 24-hour display through `hourCycle`, with optional seconds. Labels use the browser
  locale (`Intl.DateTimeFormat`).
- The selected slot is marked with a radio indicator; the popover closes after a slot is picked.
- Without `value`, the button starts at the current time rounded up to the next increment.
- `value` is synchronised: changing it updates the selected slot and the label.
- Returned times are `Date` objects on the `dateAnchor` day (today by default).

## Usage

```tsx
import * as React from 'react';
import { SelectTime } from '@spteck/spfx-react-controls';

export const MeetingStartPicker: React.FC = () => {
  const [start, setStart] = React.useState<Date>(() => {
    const date = new Date(2026, 8, 15);
    date.setHours(9, 0, 0, 0);
    return date;
  });

  return (
    <SelectTime
      value={start}
      onSelected={setStart}
      dateAnchor={start}
      startHour={8}
      endHour={18}
      increment={15}
      hourCycle="h23"
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/select-time`.

## Props

### `SelectTime`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onSelected` | `(time: Date) => void` | — | **Required.** Called with the picked time. Not called for the initial default time. |
| `value` | `Date` | current time rounded up to `increment` | Selected time. Only the hours and minutes are used to mark the slot. |
| `hourCycle` | `'h11' \| 'h12' \| 'h23' \| 'h24'` | browser locale preference | 12-hour (`h11`, `h12`) or 24-hour (`h23`, `h24`) display. |
| `showSeconds` | `boolean` | `false` | Shows seconds in the labels. |
| `startHour` | `number` | `0` | First hour of the range (inclusive), 0–23. |
| `endHour` | `number` | `24` | Last hour of the range (exclusive), 1–24. |
| `increment` | `number` | `30` | Minutes between slots. |
| `dateAnchor` | `Date` | today | Day used for the generated slot dates and the default time. |
| `placeholder` | `string` | `'Select a time'` | Fallback button text. A time is always selected, so it is currently not displayed. |

### `OptionTime`

The list of `MenuItemRadio` slots rendered by `SelectTime`. It must be placed inside a Fluent UI
`MenuList`; the parent `Menu` controls which slot is checked (radio group name `'time'`, values in
`HH:mm` format).

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onTimeSelect` | `(time: Date, timeText: string) => void` | — | **Required.** Called with the slot time and its label. |
| `hourCycle` | `'h11' \| 'h12' \| 'h23' \| 'h24'` | browser locale preference | 12-hour or 24-hour labels. |
| `showSeconds` | `boolean` | `false` | Shows seconds in the labels. |
| `startHour` | `number` | `0` | First hour (inclusive). |
| `endHour` | `number` | `24` | Last hour (exclusive). |
| `increment` | `number` | `30` | Minutes between slots. |
| `dateAnchor` | `Date` | today | Day used for the slot dates. |

`IOptionTimeProps` also declares `value`, which `OptionTime` does not use. The module also exports
the helpers `formatTime`, `timeKey` and `TIME_RADIO_GROUP`, and the style hooks
`useSelectTimeStyles` and `useOptionTimeStyles`.
