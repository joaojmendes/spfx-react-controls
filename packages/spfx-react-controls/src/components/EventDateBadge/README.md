# EventDateBadge

A calendar-style date block that shows the weekday, day number and month in white text, for
example `TUE` / `15` / `SEP`. The event cards place it over an image or a brand-coloured panel;
use it the same way in custom event layouts.

## Features

- Weekday and month in upper case, day number in a large tabular font.
- Three day-number sizes: `small` (64 px), `medium` (80 px) and `large` (96 px).
- Locale-aware weekday and month names.
- Transparent background with white text, so place it on a dark, brand-coloured or image
  background.

## Usage

```tsx
import { tokens } from '@fluentui/react-components';
import { EventDateBadge } from '@spteck/spfx-react-controls';

<div style={{ background: tokens.colorBrandBackground, display: 'inline-flex', borderRadius: 8 }}>
  <EventDateBadge date="2026-09-15T09:00:00Z" size="small" locale="en-GB" />
</div>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/event-date-badge`.

## Props

### `EventDateBadge`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `string \| Date` | — | **Required.** Date to display, as an ISO string or `Date`. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size of the day number. |
| `locale` | `string` | browser locale | Locale code used for the weekday and month names, for example `en-GB`. Codes without a matching date-fns locale fall back to `en-US`. |

`isOverlay` and `timezone` are part of `IEventDateBadgeProps` but currently have no effect: the
text is always white and the date is shown in the browser time zone.
