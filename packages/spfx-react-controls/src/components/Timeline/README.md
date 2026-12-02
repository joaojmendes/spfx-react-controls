# Timeline

A vertical timeline of items, each with a bullet, a connecting line, a title and free content.
Use it for activity histories, approval steps and project milestones. Items are declared as
`Timeline.Item` children.

## Features

- Compound API: `Timeline` with `Timeline.Item` children.
- Progress through `active`: items up to that index and the lines between them use the active
  colour.
- `reverseActive` fills progress from the last item upwards without reordering items.
- Custom bullet content (icons, avatars), filled or outline bullets.
- Solid, dashed or dotted connecting lines per item.
- Bullets and line on the left or right.
- Colours default to the Fluent brand colour and can be set per timeline or per item.

## Usage

```tsx
import { Body1, Caption1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={1}>
  <Timeline.Item title="Request submitted">
    <Body1>Megan Bowen submitted the site request "Contoso Marketing".</Body1>
    <Caption1>2 hours ago</Caption1>
  </Timeline.Item>
  <Timeline.Item title="Approved by IT">
    <Body1>Alex Wilber approved the request.</Body1>
    <Caption1>1 hour ago</Caption1>
  </Timeline.Item>
  <Timeline.Item title="Site provisioned">
    <Body1>Waiting for provisioning.</Body1>
  </Timeline.Item>
</Timeline>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/timeline`.

### Icon bullets and line styles

```tsx
import { tokens } from '@fluentui/react-components';
import { Checkmark12Regular, Clock12Regular } from '@fluentui/react-icons';

<Timeline active={1} bulletSize={28} align="right">
  <Timeline.Item bullet={<Checkmark12Regular />} title="Design">
    Design phase completed.
  </Timeline.Item>
  <Timeline.Item
    bullet={<Checkmark12Regular />}
    title="Development"
    lineVariant="dashed"
    color={tokens.colorPaletteGreenForeground1}
  >
    Feature implementation done.
  </Timeline.Item>
  <Timeline.Item bullet={<Clock12Regular />} title="Release" bulletAppearance="outline">
    Pending release approval.
  </Timeline.Item>
</Timeline>
```

## Props

### `Timeline`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | `Timeline.Item` elements. |
| `active` | `number` | `-1` | Index of the last active item. Items with an index up to `active` are active; `-1` means none. |
| `color` | `string` | Fluent brand colour | CSS colour of active bullets and lines. |
| `bulletSize` | `number` | `16` | Bullet diameter in px. |
| `lineWidth` | `number` | `2` | Width of the connecting line in px. |
| `bulletAppearance` | `'filled' \| 'outline'` | `'filled'` | Bullet treatment for all items. |
| `align` | `'left' \| 'right'` | `'left'` | Side of the bullets and line. |
| `reverseActive` | `boolean` | `false` | Counts `active` from the last item instead of the first. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `React.CSSProperties` | — | Inline styles on the root element. |

### `Timeline.Item`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `React.ReactNode` | — | Title shown next to the bullet. |
| `children` | `React.ReactNode` | — | Content shown below the title. |
| `bullet` | `React.ReactNode` | — | Content rendered inside the bullet, such as an icon or avatar. |
| `color` | `string` | `Timeline` `color` | Active colour for this item. |
| `lineVariant` | `'solid' \| 'dashed' \| 'dotted'` | `'solid'` | Style of the line below this item. |
| `bulletAppearance` | `'filled' \| 'outline'` | `Timeline` `bulletAppearance` | Bullet treatment for this item. |
| `active` | `boolean` | — | Forces the active state of the bullet, overriding `Timeline` `active`. |
| `lineActive` | `boolean` | — | Forces the active state of the line below this item. |
| `className` | `string` | — | Extra class on the item element. |
| `style` | `React.CSSProperties` | — | Inline styles on the item element. |
