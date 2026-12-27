import type { IFlexibleLayoutGrid } from "./IFlexibleLayoutGrid";

/**
 * Grid settings after normalization: every field present and clamped to a
 * usable value. `gap` may be 0 (widgets flush against each other) and
 * `rowGap`/`columnGap` override the shared `gap` when provided.
 */
export type IFlexibleLayoutResolvedGrid = Required<
  Pick<IFlexibleLayoutGrid, "columns" | "rowHeight" | "gap" | "rowGap" | "columnGap">
>;