import {
  FLEXIBLE_LAYOUT_DEFAULT_COLUMNS,
  FLEXIBLE_LAYOUT_DEFAULT_GAP,
  FLEXIBLE_LAYOUT_DEFAULT_ROW_HEIGHT,
  FLEXIBLE_LAYOUT_MAX_ITEMS,
  FLEXIBLE_LAYOUT_MAX_ROWS,
  FLEXIBLE_LAYOUT_PROJECTION_LADDER,
} from "../FlexibleLayout.constants";
import type { IFlexibleLayoutConstraints } from "../IFlexibleLayoutConstraints";
import type { IFlexibleLayoutGeometry } from "../IFlexibleLayoutGeometry";
import type { IFlexibleLayoutGrid } from "../IFlexibleLayoutGrid";
import type { IFlexibleLayoutResolvedGrid } from "../IFlexibleLayoutResolvedGrid";
import type { IFlexibleLayoutItem } from "../IFlexibleLayoutItem";
import type { IResolvedConstraints } from "../IResolvedConstraints";

// Re-exported for convenience so consumers can import all engine contracts
// (values and types) from the geometry module; the canonical definitions
// live in FlexibleLayout.constants.ts and the sibling interface files.
export {
  FLEXIBLE_LAYOUT_DEFAULT_COLUMNS,
  FLEXIBLE_LAYOUT_DEFAULT_GAP,
  FLEXIBLE_LAYOUT_MAX_ITEMS,
  FLEXIBLE_LAYOUT_MAX_ROWS,
  FLEXIBLE_LAYOUT_PROJECTION_LADDER,
};

/**
 * Pure, deterministic layout engine for the FlexibleLayout canvas.
 *
 * MVP placement policy (ADR-2): overlaps and out-of-bounds placements are
 * rejected — nothing is silently displaced. Add/duplicate placement uses the
 * first valid free rectangle in row-major order. There is no implicit dense
 * packing: intentional whitespace and stable positions are preserved.
 *
 * Every function is side-effect free and never mutates its inputs. No React,
 * DOM, SPFx or persistence dependencies.
 */

/**
 * Normalizes grid settings to usable values, falling back to the MVP
 * defaults. Non-finite or negative values are replaced, never thrown.
 * `gap` accepts 0 (flush widgets); the optional `rowGap`/`columnGap`
 * overrides fall back to the resolved shared gap when invalid or omitted.
 */
export const resolveGrid = (grid?: Partial<IFlexibleLayoutGrid>): IFlexibleLayoutResolvedGrid => {
  const positiveInt = (value: unknown, fallback: number): number => {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
    const normalized = Math.floor(value);
    return normalized >= 1 ? normalized : fallback;
  };
  const nonNegativeInt = (value: unknown, fallback: number): number => {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
    const normalized = Math.floor(value);
    return normalized >= 0 ? normalized : fallback;
  };
  const gap = nonNegativeInt(grid?.gap, FLEXIBLE_LAYOUT_DEFAULT_GAP);
  return {
    columns: positiveInt(grid?.columns, FLEXIBLE_LAYOUT_DEFAULT_COLUMNS),
    rowHeight: positiveInt(grid?.rowHeight, FLEXIBLE_LAYOUT_DEFAULT_ROW_HEIGHT),
    gap,
    rowGap: nonNegativeInt(grid?.rowGap, gap),
    columnGap: nonNegativeInt(grid?.columnGap, gap),
  };
};

/**
 * Resolves per-item constraints against the grid. minWidth/maxWidth clamp
 * into [1, columns]; omitted maxHeight stays unbounded (safe integer max).
 */
export const resolveConstraints = (
  constraints: IFlexibleLayoutConstraints | undefined,
  grid: IFlexibleLayoutResolvedGrid,
): IResolvedConstraints => {
  const span = (value: number | undefined, fallback: number, max: number): number => {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
    const normalized = Math.floor(value);
    return Math.min(Math.max(normalized, 1), max);
  };
  return {
    minWidth: span(constraints?.minWidth, 1, grid.columns),
    maxWidth: span(constraints?.maxWidth, grid.columns, grid.columns),
    minHeight: span(constraints?.minHeight, 1, FLEXIBLE_LAYOUT_MAX_ROWS),
    maxHeight:
      typeof constraints?.maxHeight === "number" && Number.isFinite(constraints.maxHeight)
        ? Math.max(1, Math.floor(constraints.maxHeight))
        : Number.MAX_SAFE_INTEGER,
    movable: constraints?.movable !== false,
    resizable: constraints?.resizable !== false,
  };
};

/** True when all geometry values are integers within the grid bounds. */
export const isGeometryValid = (
  geometry: IFlexibleLayoutGeometry,
  grid: IFlexibleLayoutResolvedGrid,
): boolean => {
  const { x, y, width, height } = geometry ?? ({} as IFlexibleLayoutGeometry);
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    x >= 0 &&
    y >= 0 &&
    width >= 1 &&
    height >= 1 &&
    x + width <= grid.columns &&
    y + height <= FLEXIBLE_LAYOUT_MAX_ROWS
  );
};

/** True when two rectangles share at least one grid cell. */
export const rectanglesOverlap = (
  a: IFlexibleLayoutGeometry,
  b: IFlexibleLayoutGeometry,
): boolean =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

/**
 * True when `candidate` may occupy the grid: valid bounds, spans within the
 * item's resolved constraints, and no overlap with any other item. `ignoreId`
 * excludes the moved item itself from the overlap check.
 */
export const canPlace = (
  candidate: IFlexibleLayoutGeometry,
  constraints: IFlexibleLayoutConstraints | undefined,
  grid: IFlexibleLayoutResolvedGrid,
  items: readonly Pick<IFlexibleLayoutItem, "id" | "geometry">[],
  ignoreId?: string,
): boolean => {
  if (!isGeometryValid(candidate, grid)) return false;
  const resolved = resolveConstraints(constraints, grid);
  if (candidate.width < resolved.minWidth || candidate.width > resolved.maxWidth) return false;
  if (candidate.height < resolved.minHeight || candidate.height > resolved.maxHeight) return false;
  for (const item of items) {
    if (item.id === ignoreId) continue;
    if (rectanglesOverlap(candidate, item.geometry)) return false;
  }
  return true;
};

/**
 * Clamps a geometry into the grid and the item's effective constraints,
 * keeping x + width <= columns and spans within min/max. Deterministic;
 * never moves an item upward or leftward (position is preserved when valid).
 */
export const clampGeometry = (
  geometry: IFlexibleLayoutGeometry,
  constraints: IFlexibleLayoutConstraints | undefined,
  grid: IFlexibleLayoutResolvedGrid,
): IFlexibleLayoutGeometry => {
  const resolved = resolveConstraints(constraints, grid);
  const width = Math.min(
    Math.max(Number.isInteger(geometry.width) ? geometry.width : resolved.minWidth, resolved.minWidth),
    resolved.maxWidth,
    grid.columns,
  );
  const height = Math.min(
    Math.max(Number.isInteger(geometry.height) ? geometry.height : resolved.minHeight, resolved.minHeight),
    resolved.maxHeight,
    FLEXIBLE_LAYOUT_MAX_ROWS,
  );
  const x = Math.min(Math.max(Number.isInteger(geometry.x) ? geometry.x : 0, 0), grid.columns - width);
  const y = Math.min(Math.max(Number.isInteger(geometry.y) ? geometry.y : 0, 0), FLEXIBLE_LAYOUT_MAX_ROWS - height);
  return { x, y, width, height };
};

/**
 * First valid free rectangle for an item of the given span, scanned
 * row-major (top-to-bottom, left-to-right) starting at (0, 0). `ignoreId`
 * excludes an item from the overlap check (used when re-placing a moved or
 * duplicated item). Returns undefined when no fitting location exists within
 * FLEXIBLE_LAYOUT_MAX_ROWS — extending the canvas is the caller's decision.
 */
export const findFreeRect = (
  width: number,
  height: number,
  constraints: IFlexibleLayoutConstraints | undefined,
  grid: IFlexibleLayoutResolvedGrid,
  items: readonly Pick<IFlexibleLayoutItem, "id" | "geometry">[],
  ignoreId?: string,
): IFlexibleLayoutGeometry | undefined => {
  if (width < 1 || height < 1 || !Number.isInteger(width) || !Number.isInteger(height)) return undefined;
  if (width > grid.columns) return undefined;
  for (let y = 0; y + height <= FLEXIBLE_LAYOUT_MAX_ROWS; y += 1) {
    for (let x = 0; x + width <= grid.columns; x += 1) {
      const candidate = { x, y, width, height };
      if (canPlace(candidate, constraints, grid, items, ignoreId)) return candidate;
    }
  }
  return undefined;
};

/** Canonical reading order: row, then column, then id as stable tiebreak. */
export const sortInReadingOrder = <T extends Pick<IFlexibleLayoutItem, "id" | "geometry">>(
  items: readonly T[],
): T[] =>
  [...items].sort(
    (a, b) =>
      a.geometry.y - b.geometry.y || a.geometry.x - b.geometry.x || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );

/**
 * Deterministic responsive projection (ADR-3). On projected rungs
 * (targetColumns < canonical columns) every widget fills the FULL projected
 * width and items stack in stable reading order (y, x, id) — no partial
 * spans, so a narrow canvas never shows holes or half-width widgets. At the
 * canonical column count the geometry passes through unchanged. Purely
 * visual: the canonical geometry is never rewritten into storage.
 */
export const projectLayout = <T extends Pick<IFlexibleLayoutItem, "id" | "geometry">>(
  items: readonly T[],
  grid: IFlexibleLayoutResolvedGrid,
  targetColumns: number,
): Array<{ item: T; geometry: IFlexibleLayoutGeometry }> => {
  const columns =
    Number.isInteger(targetColumns) && targetColumns >= 1 ? Math.min(targetColumns, grid.columns) : grid.columns;
  const isProjection = columns < grid.columns;
  const placed: Array<{ item: T; geometry: IFlexibleLayoutGeometry }> = [];
  for (const item of sortInReadingOrder(items)) {
    const width = isProjection
      ? columns
      : Math.min(Math.max(item.geometry.width, 1), columns);
    const height = Math.max(item.geometry.height, 1);
    // Greedy first-fit: topmost row, then leftmost free column. Deterministic
    // because reading order is total (y, x, id) and the scan order is fixed.
    search: for (let y = 0; ; y += 1) {
      for (let x = 0; x <= columns - width; x += 1) {
        const candidate: IFlexibleLayoutGeometry = { x, y, width, height };
        if (placed.some((p) => rectanglesOverlap(candidate, p.geometry))) continue;
        placed.push({ item, geometry: candidate });
        break search;
      }
    }
  }
  return placed;
};