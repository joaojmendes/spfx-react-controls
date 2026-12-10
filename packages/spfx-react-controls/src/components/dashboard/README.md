# Dashboard flexible-grid update

Updated generic React control defaults:

- Minimum column width: `350px`
- Grid row unit: `120px`
- Grid gap: `16px`
- Maximum selectable row span: `12`

`Dashboard` also accepts optional framework-neutral props:

```tsx
<Dashboard
  cards={cards}
  minColumnWidth={350}
  rowHeight={120}
  gridGap={16}
  maxSpanRows={12}
/>
```

Responsive measurement changes only the rendered layout. It does not persist temporary mobile spans. Existing `onCardResize` and `onCardsReorder` callbacks remain reserved for explicit user actions.

Set `enableSmartPacking` to fill available grid gaps using the configured card sizes and the current column count. The option defaults to `false`. The Operations dashboard in the showcase uses it with `enableDragAndDrop={false}`.

Smart packing preserves the configured sizes and order in IndexedDB when `enableCache` is enabled. Supplying `onCardResize` or `onCardsReorder` delegates persistence to the host. A card's configured column span survives a temporary reduction in available columns.

The smaller row unit changes the physical meaning of existing `spanRows`. Existing configurations may need their row spans increased to retain the same visual height.
