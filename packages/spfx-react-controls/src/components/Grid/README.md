# Grid

A responsive CSS Grid layout component for card dashboards, people directories, and photo grids. Columns either adapt automatically to a minimum item width or follow a fixed column count capped by the container width.

## Import

```tsx
import { Grid } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/grid`.

## Props

### IGridProps (extends IBaseProps)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cols` | `number` | — | Fixed number of columns. The count is capped by the container width: 1 below 576 px, 2 from 576 px, 3 from 768 px, 4 from 992 px, 5 from 1400 px, and 6 from 1900 px. When set, `gridItemAutoFlow` and `minItemWidth` are ignored. |
| `gridItemAutoFlow` | `'fit' \| 'fill'` | `'fill'` | Used when `cols` is not set: `repeat(auto-fill, ...)` or `repeat(auto-fit, ...)`. |
| `minItemWidth` | `number` | `250` | Used when `cols` is not set: minimum column width in px. |
| `verticalSpacing` | `string \| TVerticalSpacing \| TVerticalSpacingBreakPoints` | — | Row gap: a spacing token (`'xs'`, `'s'`, `'m'`, `'l'`, ...), a `px` or `%` value, or a breakpoint map. |
| `horizontalSpacing` | `string \| THorizontalSpacing \| THorizontalSpacingBreakPoints` | — | Column gap, with the same values as `verticalSpacing`. |
| `enableInfiniteScroll` | `boolean` | `false` | Makes the grid scroll vertically (`overflow-y: auto`) with a thin brand-colored scrollbar. Set a `height`. Without it, overflowing content is hidden. |
| `onScroll` | `(event: React.UIEvent<HTMLDivElement>) => void` | — | Called on scroll events once the grid is scrolled to 95% or more of its content height. Use it to load the next page. |
| `styles` | `React.CSSProperties` | — | Inline styles merged last. |

All other [IBaseProps](../baseComponentProps/README.md) props are also inherited (`padding`, `margin`, `width`, `height`, `maxWidth`, `maxHeight`, `background`, `className`).

## Examples

### Auto-fill grid

```tsx
<Grid minItemWidth={240} verticalSpacing="m" horizontalSpacing="m" padding="m">
  <div>Q3 Sales Report</div>
  <div>Brand Guidelines</div>
  <div>Project Phoenix</div>
  <div>Onboarding Checklist</div>
</Grid>
```

### People grid with a column count

```tsx
import { Grid } from '@spteck/spfx-react-controls';
import { Avatar, Caption1, Card, CardHeader, Subtitle2, tokens } from '@fluentui/react-components';

const people = [
  { name: 'Adele Vance', role: 'Product Manager' },
  { name: 'Alex Wilber', role: 'UX Designer' },
  { name: 'Allan Deyoung', role: 'Engineer' },
  { name: 'Bianca Pisani', role: 'Data Scientist' },
  { name: 'Diego Siciliani', role: 'Architect' },
  { name: 'Emily Braun', role: 'Researcher' },
];

<Grid
  cols={3}
  horizontalSpacing="m"
  verticalSpacing="m"
  padding="m"
  background={tokens.colorNeutralBackground3}
>
  {people.map((p) => (
    <Card key={p.name}>
      <CardHeader
        image={<Avatar name={p.name} size={40} />}
        header={<Subtitle2>{p.name}</Subtitle2>}
        description={<Caption1>{p.role}</Caption1>}
      />
    </Card>
  ))}
</Grid>
```

### Infinite scroll

```tsx
const [items, setItems] = React.useState(people.slice(0, 6));

const handleLoadMore = React.useCallback(() => {
  // Called when the user scrolls past 95% of the content
  setItems((prev) => [...prev, ...fetchNextPage()]);
}, []);

<Grid
  cols={3}
  horizontalSpacing="m"
  verticalSpacing="m"
  padding="m"
  height={400}
  enableInfiniteScroll
  onScroll={handleLoadMore}
>
  {items.map((p) => (
    <Card key={p.name}>
      <CardHeader header={<Subtitle2>{p.name}</Subtitle2>} description={<Caption1>{p.role}</Caption1>} />
    </Card>
  ))}
</Grid>
```

`onScroll` fires on every scroll event past the 95% threshold, so guard against loading the same page twice.

## Notes

- For named-area layouts with LayoutItem support, use Layout instead.
- For flex-based rows/columns, use Stack.
- Uses a ResizeObserver so the column count and breakpoint-based spacing follow the container width.
