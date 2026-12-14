# BaseComponentProps (IBaseProps)

The shared base interface that several layout, card, and feed components extend. Provides consistent responsive spacing, sizing, and styling props across the library.

## Import

`IBaseProps` is an internal interface: it is not exported from `@spteck/spfx-react-controls` and has no focused entry point. Its props are available through the props interfaces of the components that extend it, such as `ICenterProps` or `ICardProps`.

## Interface definition

```typescript
interface IBaseProps {
  // Gap between child items
  verticalSpacing?: string | TVerticalSpacing | TVerticalSpacingBreakPoints;
  horizontalSpacing?: string | THorizontalSpacing | THorizontalSpacingBreakPoints;

  // Spacing
  padding?: string | TPading | TPaddingBreakPoints;
  paddingTop?: string | TPading | TPaddingBreakPoints;
  paddingBottom?: string | TPading | TPaddingBreakPoints;
  paddingLeft?: string | TPading | TPaddingBreakPoints;
  paddingRight?: string | TPading | TPaddingBreakPoints;

  margin?: string | TPading | TPaddingBreakPoints;
  marginTop?: string | TPading | TPaddingBreakPoints;
  marginBottom?: string | TPading | TPaddingBreakPoints;
  marginLeft?: string | TPading | TPaddingBreakPoints;
  marginRight?: string | TPading | TPaddingBreakPoints;

  // Sizing
  width?: string | number;
  height?: string | number;
  maxWidth?: string | number;
  maxHeight?: string | number;

  // Visual
  background?: string;

  // CSS
  className?: string;
  styles?: React.CSSProperties;
}
```

The spacing types are exported from the package root: `TBaseSpacing`, `TPading`,
`TPaddingBreakPoints`, `TVerticalSpacing`, `TVerticalSpacingBreakPoints`,
`THorizontalSpacing`, and `THorizontalSpacingBreakPoints`.

## Props

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `verticalSpacing` | `string \| TVerticalSpacing \| TVerticalSpacingBreakPoints` | — | Row gap between child items |
| `horizontalSpacing` | `string \| THorizontalSpacing \| THorizontalSpacingBreakPoints` | — | Column gap between child items |
| `padding` | `string \| TPading \| TPaddingBreakPoints` | — | Padding on all sides. Individual sides override it |
| `paddingTop`, `paddingBottom`, `paddingLeft`, `paddingRight` | `string \| TPading \| TPaddingBreakPoints` | — | Padding for one side |
| `margin` | `string \| TPading \| TPaddingBreakPoints` | — | Margin on all sides. Individual sides override it |
| `marginTop`, `marginBottom`, `marginLeft`, `marginRight` | `string \| TPading \| TPaddingBreakPoints` | — | Margin for one side |
| `width` | `string \| number` | — | Width |
| `height` | `string \| number` | — | Height |
| `maxWidth` | `string \| number` | — | Maximum width |
| `maxHeight` | `string \| number` | — | Maximum height |
| `background` | `string` | — | CSS `background` value |
| `className` | `string` | — | Additional CSS class |
| `styles` | `React.CSSProperties` | — | Extra inline styles |

Each component decides which of these props it applies. `AspectRatio`, `Card`,
`Carousel`, `Center`, and `Grid` apply them through the library's shared style
helper, which also sets `overflow: auto` on the root and ignores `padding*` and
`margin*` keys inside `styles` (use the props instead). For other components,
check their own README.

## Responsive spacing

Spacing props accept a token, a whole-number pixel or percent value, or a breakpoint map.

### Tokens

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

Tokens map to the Fluent UI `spacingHorizontal*` tokens (padding, margin,
`horizontalSpacing`) or `spacingVertical*` tokens (`verticalSpacing`). Values
such as `"16px"` or `"5%"` are used as is. Any other string (for example
`"1rem"`) falls back to the `"m"` token.

```tsx
import { Center } from '@spteck/spfx-react-controls';

// Token
<Center padding="l" height={200}>Welcome to Contoso</Center>

// Pixel value
<Center padding="16px" height={200}>Welcome to Contoso</Center>

// Breakpoint-responsive
<Center padding={{ small: 's', medium: 'l', large: 'xl' }} height={200}>
  Welcome to Contoso
</Center>
```

### Breakpoints

A breakpoint map has the keys `extraSmall`, `small`, `medium`, `large`, and
`extraLarge`. The breakpoint is chosen from the component's own measured
width, not the viewport:

| Container width | Breakpoint |
| --- | --- |
| < 576px | Extra small |
| ≥ 576px | Small (`small`) |
| ≥ 768px | Medium (`medium`) |
| ≥ 992px | Large (`large`) |
| ≥ 1200px | Extra large |
| ≥ 1400px | Extra extra large |
| ≥ 1900px | XXX large |

Only the `small`, `medium`, and `large` keys are currently read from the map.
For the other breakpoints a fixed token is used instead: `"xs"` for extra small,
`"xl"` for extra large, `"xxl"` for extra extra large, and `"m"` for XXX large.

## Components that extend IBaseProps

- `AspectRatio`, `Card`, `Carousel`, `Center`, `Grid`
- `Dropzone`, `Hero`, `SplitPane`, `RichTextEditor`
- `EventCard`, `EventCardCompact`, `EventBigCard`, `EventFeed`
- `NewsCard`, `NewsCardCompact`, `NewsBigCard`, `NewsFeed`
- `TextControl` (all props except `styles`)

`Stack`, `Space`, and `Popup` do not extend `IBaseProps`; see their own READMEs for their spacing props.
