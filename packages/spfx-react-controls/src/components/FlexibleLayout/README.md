# FlexibleLayout

Generic controlled dashboard canvas on a CSS Grid: drag and resize widgets from
explicit handles, snap previews with overlap rejection, hybrid displacement for
occupied drops (swap or push-down), and a deterministic responsive projection
in read mode. Fully controlled: the caller owns the canonical items and each
successful gesture emits exactly one committed `onLayoutChange`.

## Import

```tsx
import {
  FlexibleLayout,
  findFreeRect,
  type IFlexibleLayoutItem,
} from '@spteck/spfx-react-controls/flexible-layout';
```

Also re-exported from the main entry point `@spteck/spfx-react-controls`.

## Props

### `IFlexibleLayoutProps<T>`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly IFlexibleLayoutItem<T>[]` | **Required** | Canonical items (id + geometry + host data). Caller owns them |
| `grid` | `Partial<IFlexibleLayoutGrid>` | 12 columns / 40px rows / 12px gap | Canonical grid settings. More columns and lower rows make moving and resizing finer. `rowGap`/`columnGap` override `gap` per axis; `gap: 0` renders flush widgets |
| `editMode` | `boolean` | **Required** | Edit mode shows chrome (selection, drag/resize handles) and enables gestures |
| `selectedItemId` | `string` | — | Controlled selected item id |
| `onSelectionChange` | `(id: string \| undefined) => void` | — | Emitted on selection change; `undefined` deselects |
| `onLayoutChange` | `(items: readonly IFlexibleLayoutItem<T>[]) => void` | — | Emitted once per committed gesture with the full new item list; never during pointer moves |
| `displacementMode` | `"hybrid" \| "reject"` | `"hybrid"` | Occupied-slot policy. Hybrid: moves swap when one occupant fits, otherwise occupants are pushed down; resizes only push down. Reject reverts occupied drops |
| `renderItem` | `(item) => ReactNode` | **Required** | Renders the widget content of an item |
| `renderItemActions` | `(item) => ReactNode` | — | Optional per-item action chrome rendered while editing (e.g. a remove button) |
| `className` | `string` | — | Additional class on the canvas container |

### `IFlexibleLayoutItem<T>`

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Stable instance identifier (React key and collision identity) |
| `label` | `string` | Name used by screen readers for the item and its handles while editing. Defaults to `id` |
| `geometry` | `IFlexibleLayoutGeometry` | Canonical geometry `{ x, y, width, height }` in grid cells (x = inline-start coordinate; mirrored in RTL containers) |
| `data` | `T` | Host payload rendered by `renderItem`; only serializable data belongs in a persisted layout document |
| `constraints` | `IFlexibleLayoutConstraints` | Optional editor constraints (min/max span, `movable`, `resizable`); not part of the serialized geometry |

## Interaction model

- **Selection**: click/tap an item, or focus it with Tab and press Enter/Space.
  Handles of the selected item are focusable Fluent buttons.
- **Move**: drag the move handle (or focus it and use arrow keys). Drop on an
  occupied slot swaps when both fit (hybrid) or cascades the occupants down.
- **Resize**: right, bottom and bottom-right corner handles; arrow keys resize
  by one cell. Resizing into occupied space pushes widgets below down.
- **Cancel**: Escape reverts to the origin geometry; invalid drops revert
  automatically. Focus returns to the initiating handle after every gesture.
- **Announcements**: every committed/cancelled gesture is announced through a
  polite live region.

## Responsive behavior and accessibility

- Read mode projects the canonical geometry to fewer columns
  (12 → 8 → 4 → 1) on narrower containers: every widget fills the full
  projected width and items stack in reading order (no partial spans or
  holes); editing is disabled while projected.
- RTL: the canvas honors `direction` (set `dir="rtl"` on an ancestor). Grid
  placement, handle chrome, drag deltas and arrow keys all mirror.
- Forced colors (Windows high contrast): selection/preview outlines pin to the
  `Highlight` system color, shadows are dropped, and invalid previews use a
  dashed outline as a non-color cue.
- `prefers-reduced-motion`: all inner transitions/animations are disabled.
- Text selection is suppressed while dragging from a handle.

## Pure engine helpers

`findFreeRect`, `canPlace`, `isGeometryValid`, `projectLayout`,
`resolveDisplacement` and the geometry/validation utilities are exported from
the same entry point for hosts that need placement logic without the canvas.