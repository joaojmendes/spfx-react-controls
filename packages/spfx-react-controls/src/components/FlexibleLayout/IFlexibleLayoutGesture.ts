import type { IFlexibleLayoutDisplacement } from "./IFlexibleLayoutDisplacement";
import type { IFlexibleLayoutGeometry } from "./IFlexibleLayoutGeometry";
import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";

/** Kind of an active layout gesture. */
export type IFlexibleLayoutGestureKind = "move" | "resize";

/**
 * Transient state of one in-flight drag/resize gesture (doc §6). Only one
 * gesture exists at a time; the canvas renders `candidateGeometry` as a
 * preview until the gesture commits (pointer up) or reverts (invalid drop,
 * Escape, lost pointer capture or unmount).
 */
export interface IFlexibleLayoutGesture {
  /** Id of the item being gestured. */
  itemId: string;
  kind: IFlexibleLayoutGestureKind;
  /** Affected edge while resizing; undefined for move gestures. */
  edge?: IFlexibleLayoutResizeEdge;
  /** Geometry when the gesture started (used to revert). */
  originGeometry: IFlexibleLayoutGeometry;
  /** Current snapped candidate preview geometry. */
  candidateGeometry: IFlexibleLayoutGeometry;
  /** True when the candidate passes the pure geometry rules (canPlace). */
  valid: boolean;
  /**
   * Resolved displacement when the candidate is bounds-valid but occupied
   * (hybrid mode). Undefined on a free drop, on resize gestures and in
   * "reject" mode. `valid` accounts for the displacement outcome.
   */
  displacement?: IFlexibleLayoutDisplacement;
}