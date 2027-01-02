/**
 * MVP document bounds (ADR-1): reject pathological layouts at validation time.
 */
export const FLEXIBLE_LAYOUT_MAX_ITEMS = 100;
export const FLEXIBLE_LAYOUT_MAX_ROWS = 1000;

/** MVP canonical grid defaults (ADR-1). */
export const FLEXIBLE_LAYOUT_DEFAULT_COLUMNS = 12;
export const FLEXIBLE_LAYOUT_DEFAULT_ROW_HEIGHT = 40;
export const FLEXIBLE_LAYOUT_DEFAULT_GAP = 12;

/** Responsive projection ladder (ADR-3). Canonical grid columns come first. */
export const FLEXIBLE_LAYOUT_PROJECTION_LADDER = [12, 8, 4, 1] as const;