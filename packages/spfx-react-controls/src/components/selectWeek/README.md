# SelectWeek

A circular menu button that shows the selected week range and opens a calendar that selects whole
weeks. `CalendarControl` uses it in its toolbar for the week view.

## Features

- Button label shows the week range, for example `13 – Sep 19, 2026` or `28 Sep – Oct 4, 2026`,
  formatted with `locale`.
- Calendar popover that highlights the whole week, with a "Go to today" link. The popover closes
  after a day is picked.
- Returns the first and last day of the week, based on `firstDayOfWeek` and `timeZone`.
- The first day of the week defaults to the locale preference.

## Usage

```tsx
import * as React from 'react';
import { SelectWeek } from '@spteck/spfx-react-controls';

export const TimesheetWeekPicker: React.FC = () => {
  const [week, setWeek] = React.useState<{ startDate: Date; endDate: Date }>();

  return (
    <>
      <SelectWeek
        value={new Date(2026, 8, 15)}
        onSelected={setWeek}
        locale="en-GB"
        firstDayOfWeek={1}
        timeZone="Europe/London"
      />
      {week && (
        <span>
          {week.startDate.toLocaleDateString('en-GB')} – {week.endDate.toLocaleDateString('en-GB')}
        </span>
      )}
    </>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/select-week`.

## Props

### `SelectWeek`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onSelected` | `(week: { startDate: Date; endDate: Date }) => void` | — | **Required.** Called with the first and last day of the picked week. |
| `value` | `Date` | today | Any date in the initially selected week. Later changes to `value` are not reflected; remount the control (for example with a `key`) to reset it. |
| `locale` | `string \| Locale` | `en-US` | BCP 47 code or date-fns `Locale` used for the label and the default first day of the week. Unknown regions fall back to the language, then to `en-US`. |
| `timeZone` | `string` | browser time zone | IANA time zone used to compute the week range. |
| `firstDayOfWeek` | `Day` (`0`–`6`) | locale preference, otherwise `0` | First day of the week, where 0 is Sunday. |
| `strings` | `ISelectWeekStrings` | library strings | `selectWeekPlaceholder` text. A week is always selected, so the placeholder is currently not displayed. |
