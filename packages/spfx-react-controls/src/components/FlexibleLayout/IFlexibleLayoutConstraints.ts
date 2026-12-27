/**
 * Per-item sizing/motion constraints. Constraints describe editor behavior
 * and are kept separate from the serialized user geometry; they must never
 * be persisted as part of the layout document.
 */
export interface IFlexibleLayoutConstraints {
  /** Minimum column span (defaults to 1). */
  minWidth?: number;
  /** Maximum column span (defaults to the grid column count). */
  maxWidth?: number;
  /** Minimum row span (defaults to 1). */
  minHeight?: number;
  /** Maximum row span (unbounded when omitted). */
  maxHeight?: number;
  /** Whether the item may be dragged (defaults to true). */
  movable?: boolean;
  /** Whether the item may be resized via handles (defaults to true). */
  resizable?: boolean;
}