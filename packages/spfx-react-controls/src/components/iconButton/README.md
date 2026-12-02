# IconButton

A borderless, icon-only button that can swap its icon and color on hover. Use it for compact
actions such as like, edit, or share next to list items and cards.

## Features

- Shows `hoverIcon` (for example the filled variant) while the pointer is over the button.
- Icon color and hover color default to the Fluent UI brand tokens.
- Can render an image (`imageSrc`) instead of the icon.
- Disabled state with reduced opacity (`enabled={false}`).
- Built on the Fluent UI `Button`; `aria-label` defaults to the localized text "Icon button".

## Usage

```tsx
import { IconButton } from '@spteck/spfx-react-controls';
import { HeartFilled, HeartRegular } from '@fluentui/react-icons';

<IconButton
  icon={<HeartRegular />}
  hoverIcon={<HeartFilled />}
  ariaLabel="Like this news post"
  onClick={() => likePost('contoso-q3-results')}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/icon-button`.

### Custom size and colors

```tsx
import { tokens } from '@fluentui/react-components';
import { DeleteFilled, DeleteRegular } from '@fluentui/react-icons';

<IconButton
  icon={<DeleteRegular />}
  hoverIcon={<DeleteFilled />}
  color={tokens.colorPaletteRedForeground1}
  hoverColor={tokens.colorPaletteRedForeground2}
  width={32}
  height={32}
  ariaLabel="Delete document"
  onClick={() => deleteDocument(42)}
/>
```

### Disabled

```tsx
import { EditRegular } from '@fluentui/react-icons';

<IconButton icon={<EditRegular />} enabled={false} ariaLabel="Edit (read-only list)" />
```

## Props

### `IconButton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `React.ReactElement` | — | **Required.** Icon element. Its `style` is extended with the size and color. |
| `hoverIcon` | `React.ReactElement` | — | Icon shown while the pointer is over the enabled button. |
| `imageSrc` | `string` | — | Renders an `img` (with empty `alt`) instead of the icon. `color` and `hoverColor` do not apply to the image. |
| `width` | `number \| string` | `24` | Width of the button and the icon or image. |
| `height` | `number \| string` | `24` | Height of the button and the icon or image. |
| `color` | `string` | `tokens.colorBrandBackground` | Icon color. |
| `hoverColor` | `string` | `tokens.colorBrandBackgroundHover` | Icon color while hovered. |
| `onClick` | `React.MouseEventHandler<HTMLButtonElement>` | — | Click handler. Not called while disabled. |
| `enabled` | `boolean` | `true` | When `false`, the button is disabled and shown at 50% opacity. |
| `ariaLabel` | `string` | Localized "Icon button" | Accessible label. Set it for every icon-only button. |
