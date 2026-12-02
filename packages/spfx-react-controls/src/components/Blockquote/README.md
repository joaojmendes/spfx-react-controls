# Blockquote

Renders a semantic `<blockquote>` with a coloured left border, tinted background, optional icon badge, and an optional citation. Use it for quotes, callouts, and highlighted notes.

## Features

- Semantic colours (`brand`, `subtle`, `success`, `warning`, `danger`, `info`) or any CSS colour.
- Optional circular icon badge on the top-left corner.
- Optional citation rendered in a `<cite>` element below the content.
- Border radius from Fluent UI tokens or any CSS value.

## Usage

```tsx
import { Blockquote } from '@spteck/spfx-react-controls';
import { Info24Regular } from '@fluentui/react-icons';

<Blockquote icon={<Info24Regular />} color="info" cite="— Contoso IT Service Desk">
  Multi-factor authentication is required for all Microsoft 365 sign-ins from 1 July.
</Blockquote>
```

Also available from the focused entry point `@spteck/spfx-react-controls/blockquote`.

### Custom colour and radius

With a custom CSS colour, the border and icon use that colour and the background is transparent.

```tsx
<Blockquote color="#8764b8" radius="xLarge" cite="— Megan Bowen, Marketing Manager">
  The new brand centre saved our team hours every week.
</Blockquote>
```

## Props

### `Blockquote`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Quote content. |
| `icon` | `React.ReactNode` | — | Icon shown in a circular badge on the top-left corner. Hidden from assistive technologies. |
| `iconSize` | `number` | `48` | Width and height of the icon badge in pixels. |
| `color` | `BlockquoteColor \| string` | `'brand'` | Semantic colour (`'brand'`, `'subtle'`, `'success'`, `'warning'`, `'danger'`, or `'info'`) that sets the border, icon, and background colours, or any CSS colour for the border and icon. |
| `radius` | `'small' \| 'medium' \| 'large' \| 'xLarge' \| string` | `'medium'` | Radius of the end corners (right side in left-to-right layouts). Named values map to Fluent UI `borderRadius` tokens; any other string is used as a CSS value. |
| `cite` | `React.ReactNode` | — | Citation or source shown below the content. |
| `className` | `string` | — | Additional CSS class. |
| `style` | `React.CSSProperties` | — | Inline style overrides. |
