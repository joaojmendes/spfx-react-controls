import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";

/**
 * Props of the internal resize handle cluster (FlexibleLayoutResizeHandles).
 * Not a public consumption seam.
 */
export interface IFlexibleLayoutResizeHandlesProps<T> {
  item: IFlexibleLayoutItem<T>;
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
}