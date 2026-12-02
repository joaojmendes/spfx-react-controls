# Stack

A flexbox stack layout component with Fluent UI token-based spacing, full flex control, and support for direction, alignment, wrapping, and overflow.

## Import

```tsx
import { Stack } from '@spteck/spfx-react-controls';
import type { IStackProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/stack`.

`StackV2` is exported as an alias of the same component.

## Props

### `IStackProps`

`IStackProps` extends `React.HTMLAttributes<HTMLDivElement>`, so other native `div` attributes (such as `data-*`, `title`, or event handlers) are passed to the root element. The component also forwards its `ref` to the root `div`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `direction` | `"horizontal" \| "vertical"` | `"vertical"` | Flex direction (`row` or `column`) |
| `justifyContent` | `React.CSSProperties["justifyContent"]` | `"flex-start"` | Main-axis alignment |
| `alignItems` | `React.CSSProperties["alignItems"]` | `"stretch"` | Cross-axis alignment |
| `gap` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Gap between items (token or CSS value) |
| `columnGap` | `string` | — | Column gap (token or CSS value) |
| `rowGap` | `string` | — | Row gap (token or CSS value) |
| `margin` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Margin (token or CSS value) |
| `padding` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Padding (token or CSS value) |
| `width` | `React.CSSProperties["width"]` | — | Width |
| `height` | `React.CSSProperties["height"]` | — | Height |
| `wrap` | `boolean` | `false` | Allow flex wrapping |
| `overflow` | `React.CSSProperties["overflow"]` | — | CSS overflow value |
| `background` | `React.CSSProperties["backgroundColor"]` | — | Background color |
| `className` | `string` | — | Additional CSS class |
| `style` | `React.CSSProperties` | — | Inline styles, merged last into the generated class |
| `children` | `React.ReactNode` | — | Stack content |
| `id` | `string` | — | HTML `id` attribute |
| `role` | `React.AriaRole` | — | ARIA role |
| `aria-label` | `string` | — | ARIA label |
| `aria-hidden` | `boolean \| "true" \| "false"` | — | ARIA hidden |
| `onClick` | `React.MouseEventHandler<HTMLDivElement>` | — | Click handler |
| `onKeyDown` | `React.KeyboardEventHandler<HTMLDivElement>` | — | Keyboard handler |
| `tabIndex` | `number` | — | Tab index |

Individual margin/padding sides are also supported with the same token support: `marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `paddingTop`, `paddingBottom`, `paddingLeft`, `paddingRight`.

## Spacing tokens

Use named tokens for `gap`, `columnGap`, `rowGap`, margin, and padding. They map to the Fluent UI `spacingHorizontal*` tokens:

| Token | Value |
| --- | --- |
| `"xs"` | 4px |
| `"s"` | 8px |
| `"m"` | 12px |
| `"l"` | 16px |
| `"xl"` | 20px |
| `"xxl"` | 24px |

Or pass any CSS value such as `"12px"`, `"1rem"`, or `"2%"`.

## Examples

### Vertical stack with token gap

```tsx
<Stack gap="m">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Stack>
```

### Horizontal row with space-between

```tsx
<Stack
  direction="horizontal"
  justifyContent="space-between"
  alignItems="center"
  gap="l"
  padding="m"
>
  <span>Left</span>
  <span>Right</span>
</Stack>
```

### Wrapping chip/tag row

```tsx
const tags = ['Finance', 'Q3', 'Contoso', 'Budget'];

<Stack direction="horizontal" gap="s" wrap>
  {tags.map((tag) => (
    <span key={tag} style={{ padding: '4px 8px', background: '#e0e0e0', borderRadius: 4 }}>
      {tag}
    </span>
  ))}
</Stack>
```

### Card with token padding

```tsx
<Stack
  direction="vertical"
  gap="m"
  padding="l"
  background="#ffffff"
  width="100%"
  style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
>
  <h3>Card title</h3>
  <p>Card body text.</p>
</Stack>
```

## Notes

- `Stack` generates its styles with Emotion CSS and maps spacing tokens to Fluent UI spacing tokens.
- Wrapping via `wrap` is useful for tag clouds, chip lists, and responsive grids.
