# HeatMap

A calendar heat map that draws one SVG cell per day, colored by an activity count, in week columns
with weekday and month labels and a color legend. Use it for contribution graphs, sign-in activity,
page views, or any per-day metric.

## Features

- Accepts dates as `Date` values or strings: date-only `YYYY/M/D` or `YYYY-MM-DD` strings are read in
  local time; other strings are parsed with `Date`.
- Open range: the number of weeks fits the container width. Fixed range: set `endDate` to render
  exactly the requested dates (the SVG scrolls horizontally if it is wider than the container).
- Default palette from the active Fluent UI brand tokens; replace it with an array of colors or a
  threshold-to-color record.
- Fluent UI tooltips per day, with default "N activities on <date>" text and localized dates.
- Interactive cells: with `onDayClick` or `onDayActivate`, cells get `role="button"`, are focusable,
  and `onDayActivate` also fires on `Enter` and `Space`.
- Custom rendering for day cells (`rectRender`) and legend cells (`legendRender`).
- Responsive width with `ResizeObserver`, or a fixed numeric `width`.
- Exports the SVG building blocks, layout hooks, and date and color helpers.

## Usage

```tsx
import * as React from 'react';
import { HeatMap, type HeatMapValue } from '@spteck/spfx-react-controls';

const signIns: HeatMapValue[] = [
  { date: '2026/1/5', count: 12, content: '12 sign-ins to the Contoso intranet' },
  { date: '2026/1/6', count: 4 },
  { date: '2026-01-07', count: 19, data: { source: 'Teams' } },
];

export const SignInActivity: React.FC = () => (
  <HeatMap
    value={signIns}
    startDate={new Date(2026, 0, 4)}
    endDate={new Date(2026, 11, 31)}
    ariaLabel="Intranet sign-ins during 2026"
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/heat-map`.

The grid starts on the Sunday of the week that contains `startDate`. Without `startDate`, it starts
in the current week, so pass a past date to show history.

### Selecting a day

```tsx
import { tokens } from '@fluentui/react-components';
import type { HeatMapDay } from '@spteck/spfx-react-controls';

const [selectedDate, setSelectedDate] = React.useState<string>();

<HeatMap
  value={signIns}
  startDate={new Date(2026, 0, 4)}
  rectSize={15}
  space={4}
  onDayActivate={(day: HeatMapDay) => setSelectedDate(day.date)}
  getTooltipContent={(day) => `${day.count} sign-ins on ${day.dateObject.toLocaleDateString()}`}
  getDayAriaLabel={(day) => `Select ${day.dateObject.toLocaleDateString()}, ${day.count} sign-ins`}
  rectRender={(props, day) => (
    <rect
      {...props}
      rx={4}
      aria-pressed={day.date === selectedDate}
      stroke={day.date === selectedDate ? tokens.colorBrandStroke1 : undefined}
    />
  )}
  legendRender={(props) => <rect {...props} rx={4} />}
/>;
```

`day.date` is normalized to `YYYY/M/D` (for example `2026/3/21`), whatever format the value used.

### Custom colors

```tsx
import { tokens } from '@fluentui/react-components';

// Spread evenly between 0 and the highest count
<HeatMap value={signIns} panelColors={['#ebedf0', '#9be9a8', '#40c463', '#216e39']} />;

// Explicit count thresholds
<HeatMap
  value={signIns}
  panelColors={{
    0: tokens.colorNeutralBackground3,
    5: tokens.colorPaletteBerryBackground2,
    10: tokens.colorPaletteBerryForeground2,
    20: tokens.colorPaletteBerryBorderActive,
  }}
/>;
```

Days without a value use the color of the lowest threshold. Other days use the color of the first
threshold greater than their count, or the highest threshold's color when the count reaches it.

## Props

### `HeatMap`

`HeatMap` forwards its `ref` to the `<svg>` element.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `readonly HeatMapValue[]` | `[]` | Activity per day. Invalid dates are ignored; for duplicate dates the last entry wins. |
| `startDate` | `Date` | date of first render | First date shown. The grid starts on the Sunday of that week. |
| `endDate` | `Date` | — | Last date shown. When set and not before `startDate`, the number of weeks comes from the range instead of the width. |
| `rectSize` | `number` | `11` | Day cell size in pixels. |
| `legendCellSize` | `number` | `11` | Legend cell size in pixels. `0` hides the legend. |
| `space` | `number` | `2` | Gap between cells in pixels. |
| `monthPlacement` | `'top' \| 'bottom'` | `'top'` | Where month labels are drawn. |
| `weekLabels` | `readonly string[] \| false` | `['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']` | Labels for the seven rows, starting on Sunday. `false` hides them. |
| `monthLabels` | `readonly string[] \| false` | `['Jan', …, 'Dec']` | Twelve month labels. `false` hides them. |
| `panelColors` | `HeatMapPanelColors` | five Fluent brand tokens | Color scale: an array spread from `0` to the highest count, or a `Record<number, string>` of count thresholds. |
| `rectProps` | `React.SVGProps<SVGRectElement>` | — | Extra props for every day `<rect>`. Its `onClick` and `onKeyDown` run before the control's handlers; call `preventDefault()` to stop them. |
| `legendProps` | `React.SVGProps<SVGRectElement>` | — | Extra props for every legend `<rect>`. |
| `rectRender` | `HeatMapRectRender` | — | Returns a custom element for a day. Return nothing to keep the default `<rect>`. |
| `legendRender` | `HeatMapLegendRender` | — | Returns a custom element for a legend cell. |
| `showTooltip` | `boolean` | `true` | Shows a Fluent UI tooltip on each day. |
| `getTooltipContent` | `(day: HeatMapDay) => React.ReactNode` | — | Tooltip content. By default, the value's `content` (string arrays are joined with spaces) or "N activities on <date>". |
| `getDayAriaLabel` | `(day: HeatMapDay) => string` | — | Day `aria-label`. By default, "N activities on <date>". |
| `onDayClick` | `(day: HeatMapDay, event: React.MouseEvent<SVGRectElement>) => void` | — | Called when a day is clicked. Makes the cells interactive. |
| `onDayActivate` | `(day: HeatMapDay, event: HeatMapDayActivationEvent) => void` | — | Called on click, `Enter`, or `Space`. Makes the cells interactive. |
| `width` | `number \| string` | `'100%'` when `responsive` | A number fixes the layout width in pixels; a string sets the CSS width of the root, and the layout follows the measured width. |
| `height` | `number \| string` | computed | Height of the `<svg>`. |
| `responsive` | `boolean` | `true` | Tracks the container width and recomputes the number of weeks. |
| `defaultContainerWidth` | `number` | `676` | Layout width in pixels until the container is measured. |
| `ariaLabel` | `string` | localized "Activity heat map" | Accessible name and `<title>` of the SVG. |
| `locale` | `string` | browser locale | Locale for dates in the default tooltip and `aria-label`. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |
| `svgProps` | `Omit<React.SVGProps<SVGSVGElement>, 'children' \| 'width' \| 'height'>` | — | Extra props for the `<svg>`. `role` defaults to `img`; `viewBox` defaults to the computed size. |

## Types

### `HeatMapValue`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `string` | — | **Required.** Day of the activity. |
| `count` | `number` | — | **Required.** Activity count used for the color. |
| `content` | `React.ReactNode \| readonly string[]` | — | Default tooltip content for the day. |
| `data` | `unknown` | — | Custom data, available on `HeatMapDay`. |

### `HeatMapDay`

Passed to callbacks and renderers. Extends `HeatMapValue` (with `count` `0` for days without a value).

| Property | Type | Description |
| --- | --- | --- |
| `date` | `string` | Normalized date key, `YYYY/M/D`. |
| `dateObject` | `Date` | Local date at midnight. |
| `column` | `number` | Week column, starting at `0`. |
| `row` | `number` | Weekday row, `0` (Sunday) to `6` (Saturday). |
| `index` | `number` | Position from the first day of the grid. |
| `hasValue` | `boolean` | Whether `value` contains this date. |

### Render callbacks

| Type | Signature |
| --- | --- |
| `HeatMapRectRender` | `(props: React.SVGProps<SVGRectElement>, value: HeatMapDay) => React.ReactElement \| void` |
| `HeatMapLegendRender` | `(props: React.SVGProps<SVGRectElement>, threshold: number) => React.ReactNode` |
| `HeatMapDayActivationEvent` | `React.MouseEvent<SVGRectElement> \| React.KeyboardEvent<SVGRectElement>` |
| `HeatMapPanelColors` | `Record<number, string> \| readonly string[]` |

## Building blocks

`HeatMap` is composed from exported parts that you can use to build a custom layout:

| Export | Description |
| --- | --- |
| `useHeatMapModel(options: UseHeatMapModelOptions)` | Returns a `HeatMapModel` (`layout`, `days`, `months`, `panelColors`, `thresholds`) for the given dates, sizes, and colors. |
| `useHeatMapContainer(defaultContainerWidth, responsive)` | Returns `{ containerRef, containerWidth }`; attach `containerRef` to the element to measure. |
| `HeatMapSvg` | Renders a `HeatMapModel` as an `<svg>` (props: `HeatMapSvgProps`; forwards `ref`). |
| `HeatMapDayCell` | Renders one day `<rect>` with its tooltip (props: `HeatMapDayCellProps`). |
| `HeatMapLegend` | Renders the legend cells (props: `HeatMapLegendProps`). |
| `HeatMapMonthLabels` | Renders the month labels (props: `HeatMapMonthLabelsProps`). |
| `HeatMapWeekLabels` | Renders the weekday labels (props: `HeatMapWeekLabelsProps`). |
| `useHeatMapStyles` | Returns the Emotion class names used by the parts. |

Helpers: `parseHeatMapDate`, `getHeatMapDateKey`, `getHeatMapStartOfWeek`, `addHeatMapDays`,
`differenceInHeatMapCalendarDays`, `isValidHeatMapDate`, `normalizeHeatMapData`,
`normalizeHeatMapPanelColors`, `convertHeatMapPanelColors`, `getHeatMapThresholds`,
`resolveHeatMapColor`, `buildHeatMapLayout`, `createHeatMapDays`, `createHeatMapMonthMarkers`, and
`getDefaultHeatMapDayLabel`. Default values are exported as `DEFAULT_HEAT_MAP_RECT_SIZE`,
`DEFAULT_HEAT_MAP_LEGEND_CELL_SIZE`, `DEFAULT_HEAT_MAP_SPACE`, `DEFAULT_HEAT_MAP_WIDTH`,
`DEFAULT_HEAT_MAP_WEEK_LABELS`, `DEFAULT_HEAT_MAP_MONTH_LABELS`, and `DEFAULT_HEAT_MAP_PANEL_COLORS`.
