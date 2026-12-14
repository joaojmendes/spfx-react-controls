/**
 * Pure, deterministic dashboard packing engine.
 *
 * Canonical order and user-configured spans are authoritative inputs. The
 * engine derives explicit grid positions for a given column count and never
 * mutates its inputs. It has no React, DOM, SPFx or persistence dependencies.
 *
 * Placement is row-major first-fit with backfill: each card is placed in the
 * first free rectangle scanning rows top-to-bottom and columns left-to-right.
 * Backfill is intentional and may place a later card visually before an
 * earlier one; visual order is therefore derived from the result, never
 * assumed to match canonical order.
 */

export interface IDashboardCardLayout {
  /** Stable card identifier. */
  id: string;
  /** User-configured column span (canonical, never rewritten here). */
  spanCols: number;
  /** User-configured row span (canonical, never rewritten here). */
  spanRows: number;
}

export interface IPlacedCard {
  id: string;
  /** 1-based inclusive grid row. */
  rowStart: number;
  /** 1-based inclusive grid column. */
  colStart: number;
  /** Effective column span, clamped to the available columns. */
  spanCols: number;
  /** Effective row span. */
  spanRows: number;
}

const toPositiveInt = (value: number, fallback: number): number => {
  if (!Number.isFinite(value)) return fallback;
  const normalized = Math.floor(value);
  return normalized >= 1 ? normalized : fallback;
};

/** Coerces any column count into a usable positive integer. */
export const normalizeColumnCount = (availableCols: number): number =>
  toPositiveInt(availableCols, 1);

const cellKey = (row: number, col: number): string => `${row}:${col}`;

const isRectFree = (
  occupied: ReadonlySet<string>,
  rowStart: number,
  colStart: number,
  spanCols: number,
  spanRows: number,
): boolean => {
  for (let row = rowStart; row < rowStart + spanRows; row += 1) {
    for (let col = colStart; col < colStart + spanCols; col += 1) {
      if (occupied.has(cellKey(row, col))) return false;
    }
  }
  return true;
};

const occupyRect = (
  occupied: Set<string>,
  rowStart: number,
  colStart: number,
  spanCols: number,
  spanRows: number,
): void => {
  for (let row = rowStart; row < rowStart + spanRows; row += 1) {
    for (let col = colStart; col < colStart + spanCols; col += 1) {
      occupied.add(cellKey(row, col));
    }
  }
};

const findFirstFit = (
  occupied: ReadonlySet<string>,
  spanCols: number,
  spanRows: number,
  columns: number,
  maxRow: number,
): { rowStart: number; colStart: number } => {
  const lastCol = columns - spanCols + 1;
  for (let row = 1; row <= maxRow; row += 1) {
    for (let col = 1; col <= lastCol; col += 1) {
      if (isRectFree(occupied, row, col, spanCols, spanRows)) {
        return { rowStart: row, colStart: col };
      }
    }
  }
  // Unreachable: maxRow is derived from the total requested height.
  return { rowStart: maxRow + 1, colStart: 1 };
};

/**
 * Places every layout in canonical order and returns one entry per input, in
 * the same order. Effective spans are clamped to the available columns; the
 * input layouts are never modified.
 */
export const packDashboardLayout = (
  layouts: readonly IDashboardCardLayout[],
  availableCols: number,
): IPlacedCard[] => {
  const columns = normalizeColumnCount(availableCols);
  const occupied = new Set<string>();
  const placed: IPlacedCard[] = [];

  // Worst case every card starts on its own row, so the total requested
  // height bounds the search space.
  const maxRow =
    layouts.reduce(
      (total, layout) => total + toPositiveInt(layout.spanRows, 1),
      0,
    ) + 1;

  for (const layout of layouts) {
    const spanCols = Math.min(toPositiveInt(layout.spanCols, 1), columns);
    const spanRows = toPositiveInt(layout.spanRows, 1);
    const { rowStart, colStart } = findFirstFit(
      occupied,
      spanCols,
      spanRows,
      columns,
      maxRow,
    );
    occupyRect(occupied, rowStart, colStart, spanCols, spanRows);
    placed.push({ id: layout.id, rowStart, colStart, spanCols, spanRows });
  }

  return placed;
};

/**
 * Derives the visual reading order (top-to-bottom, left-to-right) from a
 * placement result. This is the order drag-and-drop and keyboard navigation
 * must follow, and it may differ from canonical order after backfill.
 */
export const getVisualOrder = (
  placed: readonly IPlacedCard[],
): IPlacedCard[] =>
  [...placed].sort(
    (a, b) => a.rowStart - b.rowStart || a.colStart - b.colStart,
  );
