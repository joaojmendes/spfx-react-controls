# Container

A responsive flexbox container for grouping content with configurable alignment, centering, and max-width constraints.

## Import

```tsx
import { Container } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/container`.

## Props

### IContainerProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `maxWidth` | `number \| string` | — | Maximum width of the container. Applied once the container has been measured. |
| `centerContent` | `boolean` | `true` | When `true`, children are wrapped in the `Center` component. |
| `alignItems` | `'flex-start' \| 'center' \| 'flex-end' \| 'stretch'` | `'center'` | Flex `align-items`. |
| `justifyContent` | `'flex-start' \| 'center' \| 'flex-end' \| 'space-between' \| 'space-around'` | `'center'` | Flex `justify-content`. |
| `flexDirection` | `'row' \| 'column'` | `'row'` | Flex direction. |
| `className` | `string` | — | Additional CSS class. |
| `style` | `React.CSSProperties` | — | Inline styles. The `padding` and `margin` shorthands are ignored; use longhand properties such as `paddingTop`. |
| `children` | `React.ReactNode` | — | Container content. |

## Examples

### Page content wrapper

```tsx
<Container
  maxWidth={1200}
  centerContent={false}
  flexDirection="column"
  alignItems="stretch"
  style={{ paddingTop: 24, paddingBottom: 24, paddingLeft: 16, paddingRight: 16 }}
>
  <h1>Contoso Intranet</h1>
  <p>Page content goes here.</p>
</Container>
```

### Centered hero section

```tsx
import { Button } from '@fluentui/react-components';

<Container
  alignItems="center"
  justifyContent="center"
  flexDirection="column"
  centerContent={false}
  style={{ minHeight: 400, background: '#f0f4ff' }}
>
  <h2>Build better apps faster</h2>
  <p>Enterprise-grade React components for Microsoft 365.</p>
  <Button appearance="primary" size="large">Get Started</Button>
</Container>
```

### Left-aligned content column

```tsx
<Container
  alignItems="flex-start"
  justifyContent="flex-start"
  flexDirection="column"
  centerContent={false}
  maxWidth={720}
  style={{ paddingTop: 24, paddingLeft: 24 }}
>
  <h3>Article Title</h3>
  <p>Article content...</p>
</Container>
```

## Notes

- Container wraps children in a flex container and, by default, centers them with the Center component. With `centerContent`, the flex props apply to the single `Center` wrapper, so set `centerContent={false}` to lay out the children directly.
- Uses a ResizeObserver for responsive styling.
- The root element always has `id="container"`.
- For a full-page named-area layout, use Layout instead.
- For simple flex rows/columns, Stack is usually a lighter choice.
