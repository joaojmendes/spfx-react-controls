# RenderSpinner

A Fluent UI loading spinner with configurable size, label text, and label position, centered in its container.

## Import

```tsx
import { RenderSpinner } from '@spteck/spfx-react-controls';
import type { IRenderSpinnerProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-spinner`.

## Props

### `IRenderSpinnerProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | `"extra-tiny" \| "tiny" \| "extra-small" \| "small" \| "medium" \| "large" \| "extra-large" \| "huge"` | Yes | — | Fluent `Spinner` size |
| `label` | `string` | No | — | Label text displayed near the spinner. When omitted, the localized "Loading..." string is used as the `aria-label` |
| `labelPosition` | `"above" \| "below" \| "before" \| "after"` | No | — | Position of the label relative to the spinner. Uses the Fluent `Spinner` default when omitted |
| `style` | `React.CSSProperties` | No | — | Inline styles applied to the Fluent `Spinner` element |
| `className` | `string` | No | — | Additional CSS class applied to the Fluent `Spinner` element |

## Examples

### Full-page loading

```tsx
import { Center, RenderSpinner } from '@spteck/spfx-react-controls';

<Center height="100vh">
  <RenderSpinner size="large" label="Loading..." labelPosition="below" />
</Center>
```

### Loading state for a data section

```tsx
{isLoading ? (
  <div style={{ height: 200 }}>
    <RenderSpinner size="medium" label="Fetching documents" labelPosition="below" />
  </div>
) : (
  <ul>
    {documents.map((doc) => (
      <li key={doc.id}>{doc.name}</li>
    ))}
  </ul>
)}
```

### Spinner with label to the right

```tsx
<RenderSpinner size="small" label="Processing..." labelPosition="after" />
```

## Notes

- Wraps the Fluent UI 9 `Spinner` component.
- The spinner is wrapped in a flex container with `width: 100%` and `height: 100%` that centers it horizontally and vertically, so it fills and centers within its parent.
- The `Spinner` element has a fixed 100px by 100px box; use `style` or `className` to change it.
- Size `"huge"` is the largest; `"extra-tiny"` is the smallest.
