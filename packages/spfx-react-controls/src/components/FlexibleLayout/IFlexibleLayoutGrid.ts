/**
 * Canonical grid settings stored with the page document. Changing them is an
 * explicit layout migration, never an implicit runtime adjustment.
 */
export interface IFlexibleLayoutGrid {
  /** Column count of the canonical editing grid (MVP default: 12). */
  columns: number;
  /** Row unit in pixels (MVP default: 40). */
  rowHeight: number;
  /**
   * Shared gap between grid tracks in pixels (MVP default: 12). Use 0 for
   * flush widgets; overridden per axis by rowGap/columnGap when provided.
   */
  gap: number;
  /** Vertical gap override in pixels; falls back to `gap` when omitted. */
  rowGap?: number;
  /** Horizontal gap override in pixels; falls back to `gap` when omitted. */
  columnGap?: number;
}