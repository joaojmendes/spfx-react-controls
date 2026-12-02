# Spoiler

Clips long content to a maximum height and adds a "show more" / "show less" link below it. Use it
for long descriptions, announcements, or comments that should not take over the page.

## Features

- Shows the toggle only when the content is taller than `maxHeight`; the content height is
  measured with `ResizeObserver`, so the toggle reacts to content changes.
- Animated expand and collapse (`max-height` transition), configurable or disabled with
  `transitionDuration={0}`.
- Controlled (`expanded` + `onExpandedChange`) or uncontrolled (`defaultExpanded`) state.
- The toggle is a Fluent UI `Link` with `aria-expanded` and `aria-controls` pointing to the
  content `role="region"`, plus optional separate accessible labels for each state.

## Usage

```tsx
import { Spoiler } from '@spteck/spfx-react-controls';

<Spoiler maxHeight={80} showLabel="Show more" hideLabel="Show less">
  <p>
    Contoso is moving to a hybrid work model. From 1 March, every team can choose up to three
    office days per week.
  </p>
  <p>
    Desk booking opens in the Contoso Workplace app on 15 February. Lisbon and Seattle offices
    will add 120 new hot desks and 14 meeting rooms equipped with Microsoft Teams Rooms.
  </p>
  <p>Questions? Contact workplace@contoso.com.</p>
</Spoiler>
```

Also available from the focused entry point `@spteck/spfx-react-controls/spoiler`.

### Controlled state

```tsx
import * as React from 'react';
import { Spoiler } from '@spteck/spfx-react-controls';

const [expanded, setExpanded] = React.useState(false);

<Spoiler
  maxHeight={60}
  showLabel="Show details"
  hideLabel="Hide details"
  showAriaLabel="Show the full announcement"
  hideAriaLabel="Collapse the announcement"
  expanded={expanded}
  onExpandedChange={setExpanded}
  transitionDuration={300}
>
  <p>Quarterly all-hands: Thursday 10:00 in the Seattle auditorium and on Microsoft Teams.</p>
  <p>The agenda, slides, and recording will be shared on the Contoso Intranet news page.</p>
</Spoiler>
```

## Props

### `Spoiler`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Content that can be collapsed and expanded. |
| `showLabel` | `React.ReactNode` | — | **Required.** Toggle label while the content is collapsed. |
| `hideLabel` | `React.ReactNode` | — | **Required.** Toggle label while the content is expanded. |
| `maxHeight` | `number` | `100` | Visible height in px while collapsed. |
| `defaultExpanded` | `boolean` | `false` | Initial expanded state when uncontrolled. |
| `expanded` | `boolean` | — | Controlled expanded state. When set, the control does not change its own state. |
| `onExpandedChange` | `(expanded: boolean) => void` | — | Called with the new state when the toggle is clicked. |
| `transitionDuration` | `number` | `200` | Expand and collapse transition duration in ms. |
| `showAriaLabel` | `string` | — | `aria-label` of the toggle while collapsed. |
| `hideAriaLabel` | `string` | — | `aria-label` of the toggle while expanded. |
| `controlRef` | `React.Ref<HTMLAnchorElement & HTMLButtonElement>` | — | Ref forwarded to the toggle link. |
| `className` | `string` | — | Additional CSS class for the root element. |
| `style` | `React.CSSProperties` | — | Inline styles for the root element. |
