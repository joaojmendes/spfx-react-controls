/**
 * Canonical grid settings stored with the page document. Changing them is an
 * explicit layout migration, never an implicit runtime adjustment.
 */
export interface IFlexibleLayoutGrid {
  /** Column count of the canonical editing grid (MVP default: 12). */
  columns: number;
  /** Row unit in pixels (MVP default: 40). */
  rowHeight: number;
  /** Gap between grid tracks in pixels (MVP default: 12). */
  gap: number;
}