import type { IFlexibleLayoutDisplacementMode } from "./IFlexibleLayoutDisplacementMode";
import type { IFlexibleLayoutGrid } from "./IFlexibleLayoutGrid";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";

/**
 * Public contract of the generic FlexibleLayout canvas (ADR-4).
 *
 * Controlled API: canonical items are owned by the caller; transient gesture
 * state lives inside the component and a successful gesture emits exactly one
 * committed `onLayoutChange`. Pointer moves never emit persisted updates.
 * Selection is fully controlled via `selectedItemId`/`onSelectionChange`.
 */
export interface IFlexibleLayoutProps<T = unknown> {
  /** Canonical items (id + geometry + host data). Caller owns them. */
  items: readonly IFlexibleLayoutItem<T>[];
  /**
   * Canonical grid settings; defaults to the MVP 12/40/12 grid. `gap` is the
   * shared track gap in pixels and accepts 0 for flush widgets; `rowGap` and
   * `columnGap` optionally override the vertical/horizontal gap independently.
   */
  grid?: Partial<IFlexibleLayoutGrid>;
  /** Edit mode shows chrome (selection, drag/resize handles) and enables gestures. */
  editMode: boolean;
  /** Controlled selected item id (ADR-4). */
  selectedItemId?: string;
  /** Emitted when selection changes; undefined deselects. */
  onSelectionChange?: (id: string | undefined) => void;
  /** Emitted once per committed gesture with the full new item list. */
  onLayoutChange?: (items: readonly IFlexibleLayoutItem<T>[]) => void;
  /**
   * Drop policy for occupied slots (move and resize gestures). Defaults to
   * "hybrid": moves swap when one occupant fits inside the dragged
   * rectangle, otherwise occupants are pushed down deterministically;
   * resizes only push down (a swap would relocate a widget elsewhere).
   * "reject" restores the strict MVP behaviour (occupied drops revert).
   */
  displacementMode?: IFlexibleLayoutDisplacementMode;
  /** Renders the widget content of an item. */
  renderItem: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
  /** Optional per-item action chrome rendered while editing. */
  renderItemActions?: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
  /** Test/automation hook for the canvas container. */
  className?: string;
}