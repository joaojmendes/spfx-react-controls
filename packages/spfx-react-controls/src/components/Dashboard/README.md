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

With smart packing and dragging enabled, the card DOM and tab order follow the packed placement. A drag uses the card positions at lift as the pointer targets so the preview can move cards without moving the targets. For keyboard dragging, use Space or Enter to lift and drop. Right or Down selects the next target in the starting visual order. Left or Up selects the previous target. Escape or Tab cancels and returns focus to the handle.

The drop saves the reordered input used to calculate the preview. Backfill can produce a different visual sequence from that input. Saving the packed visual sequence and packing it again can change card positions at the same width. A change to the grid's column count cancels the gesture and discards the preview. A keyboard gesture returns focus to the drag handle on drop or cancellation.

With `enableCache` enabled, Dashboard reads its IndexedDB layout on mount. An explicit resize saves card spans, and an explicit reorder saves card order. Supplying `onCardResize` or `onCardsReorder` delegates persistence to the host. Configured spans survive reordering and viewport changes.

The smaller row unit changes the physical meaning of existing `spanRows`. Existing configurations may need their row spans increased to retain the same visual height.
