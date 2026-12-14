# SelectMonth

A circular menu button that shows the selected month and year and opens a month picker. The
`CalendarControl` and `CompactCalendar` toolbars use it for month navigation. `CalendarMonth`,
the month grid inside the popover, is exported as well.

## Features

- Button label shows the month and year (for example `September 2026`), formatted with `locale`.
- Month picker with year navigation; the popover closes after a month is picked.
- Month and day names in the picker come from the library calendar strings and follow
  `LocalizationProvider` when present.
- `value` is synchronised: changing it updates the label.

## Usage

```tsx
import * as React from 'react';
import { SelectMonth } from '@spteck/spfx-react-controls';

export const ReportMonthPicker: React.FC = () => {
  const [month, setMonth] = React.useState<Date>(() => new Date(2026, 8, 1));

  return <SelectMonth value={month} onSelected={setMonth} locale="pt-PT" />;
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/select-month`.

`onSelected` is also called when the control mounts and whenever `value` changes, with `value`
(or the current date when `value` is not set). Keep `value` referentially stable, for example in
state, so the callback does not fire on every render.

## Props

### `SelectMonth`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onSelected` | `(date: Date) => void` | — | **Required.** Called with a date in the picked month, and on mount and `value` changes (see above). |
| `value` | `Date` | today | Selected month. |
| `locale` | `string \| Locale` | `en-US` | BCP 47 code or date-fns `Locale` used for the button label. Unknown regions fall back to the language, then to `en-US`. |

### `CalendarMonth`

The month grid shown in the `SelectMonth` popover, built on the Fluent UI compat `Calendar` with
the day picker hidden.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onDateChange` | `(date: Date) => void` | — | **Required.** Called with a date in the picked month. |
| `onDismiss` | `() => void` | — | **Required.** Called after a month is picked or when the calendar is dismissed. |
| `defaultSelectedDate` | `Date` | today | Initially selected month. |
| `strings` | `ICalendarMonthStrings` | library calendar strings | Month and day names and the "Go to today" label. |
