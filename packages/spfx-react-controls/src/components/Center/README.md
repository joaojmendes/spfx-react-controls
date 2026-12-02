# Center

A layout utility that centers its children both horizontally and vertically within its container using flexbox.

## Import

```tsx
import { Center } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/center`.

## Props

### ICenterProps (extends IBaseProps)

`Center` always fills its parent (`width: 100%`, `height: 100%`), so the `width` and `height` props have no effect. Size the parent element instead.

The most commonly used inherited [IBaseProps](../baseComponentProps/README.md):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `padding` | `string \| TPading \| TPaddingBreakPoints` | — | Padding around the centered content: a spacing token (`'xs'`, `'s'`, `'m'`, `'l'`, ...), a `px` or `%` value, or a breakpoint map. |
| `margin` | `string \| TPading \| TPaddingBreakPoints` | — | Margin, with the same values as `padding`. |
| `maxWidth` | `string \| number` | — | Maximum width. |
| `maxHeight` | `string \| number` | — | Maximum height. |
| `background` | `string` | — | CSS background. |
| `className` | `string` | — | Additional CSS class. |
| `styles` | `React.CSSProperties` | — | Inline styles. `width`, `height`, `display`, `overflow`, `justifyContent` and `alignItems` are always overridden. |

## Examples

### Full-page centering

```tsx
<div style={{ height: '100vh' }}>
  <Center>
    <div style={{ padding: 32, background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
      <h1>Welcome to the Contoso Intranet</h1>
      <p>Please sign in to continue.</p>
    </div>
  </Center>
</div>
```

### Centered empty state

```tsx
import { Center, Stack } from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';
import { MailInboxRegular } from '@fluentui/react-icons';

<div style={{ height: 400 }}>
  <Center>
    <Stack direction="vertical" alignItems="center" gap="s">
      <MailInboxRegular fontSize={48} />
      <p>No items found</p>
      <Button appearance="primary">Add item</Button>
    </Stack>
  </Center>
</div>
```

### Centered loading spinner

```tsx
import { Center, RenderSpinner } from '@spteck/spfx-react-controls';

<div style={{ height: 300 }}>
  <Center>
    <RenderSpinner size="large" label="Loading..." labelPosition="below" />
  </Center>
</div>
```

### Custom styled center

```tsx
<div style={{ height: 200 }}>
  <Center
    styles={{ border: '2px dashed #ccc', borderRadius: 8 }}
    background="#fafafa"
  >
    <p>Drop files here</p>
  </Center>
</div>
```

## Notes

- Center uses flexbox with `alignItems: center` and `justifyContent: center`, and hides overflowing content (`overflow: hidden`).
- Uses a ResizeObserver to respond to container size changes (for breakpoint-based spacing).
- The root element always has `id="center"`.
- For centering within a Stack, use the `alignItems="center"` and `justifyContent="center"` props on Stack instead.
