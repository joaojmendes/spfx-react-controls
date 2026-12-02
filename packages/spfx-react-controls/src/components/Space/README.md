# Space

A utility component that renders a block of whitespace. Use it to add a one-off vertical gap between two elements.

## Import

```tsx
import { Space } from '@spteck/spfx-react-controls';
import type { ISpaceProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/space`.

## Props

### `ISpaceProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `verticalSpacing` | `string \| TVerticalSpacing \| TVerticalSpacingBreakPoints` | No | — | Height of the space: a spacing token, a pixel or percent value, or a breakpoint map |
| `horizontalSpacing` | `string \| THorizontalSpacing \| THorizontalSpacingBreakPoints` | No | — | Width of the space: a spacing token, a pixel or percent value, or a breakpoint map. Takes precedence over `verticalSpacing` when both are set |

## Spacing values

Tokens map to the Fluent UI `spacingVertical*` tokens (for `verticalSpacing`) or
`spacingHorizontal*` tokens (for `horizontalSpacing`):

| Token | Value |
| --- | --- |
| `"none"` | 0 |
| `"xxs"` | 2px |
| `"xs"` | 4px |
| `"sNudge"` | 6px |
| `"s"` | 8px |
| `"mNudge"` | 10px |
| `"m"` | 12px |
| `"l"` | 16px |
| `"xl"` | 20px |
| `"xxl"` | 24px |
| `"xxxl"` | 32px |

You can also pass a whole-number pixel or percent value such as `"40px"` or
`"5%"`. Any other string (for example `"1rem"` or `"12.5px"`) falls back to the
`"m"` token.

A breakpoint map (`{ extraSmall?, small?, medium?, large?, extraLarge? }`)
picks a token based on the measured width of the space element. See
[IBaseProps](../baseComponentProps/README.md#responsive-spacing) for the
breakpoint widths and current limitations.

## Examples

### Vertical gap between sections

```tsx
<section>Announcements</section>
<Space verticalSpacing="l" />
<section>Upcoming events</section>
```

### Raw CSS value

```tsx
<Space verticalSpacing="40px" />
```

### Responsive gap

```tsx
<Space verticalSpacing={{ small: 's', medium: 'l', large: 'xxl' }} />
```

## Notes

- Space renders an empty `div` and measures its own width with a `ResizeObserver`. No size is applied until that width is greater than 0.
- Because of this, `horizontalSpacing` has no effect when the `div` starts with zero width, which is the case inside a horizontal flex row. For gaps between items in a row, use the `gap` or `columnGap` props of [Stack](../stack/README.md).
- Prefer `gap` on [Stack](../stack/README.md) for uniform spacing between list items, and use Space for one-off spacers.
