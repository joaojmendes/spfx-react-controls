import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";

/**
 * Props of the internal canvas item cell (FlexibleLayoutItem). Owned by the
 * canvas: it composes placement/selection/preview class names and forwards
 * gesture callbacks. Not a public consumption seam.
 */
export interface IFlexibleLayoutItemProps<T> {
  item: IFlexibleLayoutItem<T>;
  /**
   * Precomposed class names for the grid cell (placement + selection +
   * gesture preview). Owned by the canvas because it combines canonical,
   * projected and candidate geometry.
   */
  itemClassName: string;
  /**
   * Drop-location ghost while dragging: the element stays at its canonical
   * cell (handles remain under the pointer) and this dashed outline shows
   * where the drop lands. The canvas computes the pixel offsets from the
   * canonical-to-candidate delta and the grid metrics.
   */
  ghost?: { left: number; top: number; width: number; height: number; invalid: boolean };
  editMode: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
  onStartDrag: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
  ) => void;
  onStartResize: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge,
  ) => void;
  onHandleKeyDown: (
    event: React.KeyboardEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge | "move",
  ) => void;
  renderItem: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
  renderItemActions?: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
}