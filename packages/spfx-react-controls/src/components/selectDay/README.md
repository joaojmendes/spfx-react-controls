# SelectDay

A circular menu button that shows the selected date and opens a Fluent UI calendar to pick a
day. `CalendarControl` uses it in its toolbar for the day view; use it wherever a compact date
picker fits better than an input field.

## Features

- Button label shows the selected date in the `PP` date-fns format (for example `Sep 15, 2026`).
- Calendar popover with the selected month highlighted and a "Go to today" link.
- The popover closes after a day is picked.
- Locale-aware button label and time-zone-aware selected date. The calendar popover uses the
  default Fluent UI (English) calendar strings.

## Usage

```tsx
import * as React from 'react';
import { SelectDay } from '@spteck/spfx-react-controls';

export const MeetingDatePicker: React.FC = () => {
  const [day, setDay] = React.useState<Date>(new Date(2026, 8, 15));

  return (
    <SelectDay
      value={day}
      onSelected={setDay}
      locale="en-GB"
      timeZone="Europe/London"
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/select-day`.

## Props

### `SelectDay`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onSelected` | `(date: Date) => void` | — | **Required.** Called with the picked day, converted to `timeZone`. |
| `value` | `Date` | today | Initial date. Later changes to `value` are not reflected; remount the control (for example with a `key`) to reset it. |
| `locale` | `string \| Locale` | `en-US` | BCP 47 code or date-fns `Locale` used for the button label. Unknown regions fall back to the language, then to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used for the button label and the selected date. |
