/**
 * Explicit grid geometry of a FlexibleLayout item, in canonical logical
 * units (never pixels). Coordinates are zero-based integers; width/height are
 * positive integer spans and x + width must not exceed the grid column count.
 */
export interface IFlexibleLayoutGeometry {
  /** Zero-based column (logical inline-start coordinate). */
  x: number;
  /** Zero-based row. */
  y: number;
  /** Column span (>= 1). */
  width: number;
  /** Row span (>= 1). */
  height: number;
}