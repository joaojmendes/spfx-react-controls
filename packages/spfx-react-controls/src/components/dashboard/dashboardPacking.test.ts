import { describe, expect, it } from "vitest";
import {
  getVisualOrder,
  normalizeColumnCount,
  packDashboardLayout,
  type IDashboardCardLayout,
  type IPlacedCard,
} from "./dashboardPacking";

const card = (
  id: string,
  spanCols: number,
  spanRows: number,
): IDashboardCardLayout => ({ id, spanCols, spanRows });

const signature = (placed: readonly IPlacedCard[]): string =>
  placed
    .map((p) => `${p.id}@${p.rowStart},${p.colStart}:${p.spanCols}x${p.spanRows}`)
    .join(" ");

/** Asserts the structural invariants every placement must satisfy. */
function expectValidPlacement(
  placed: readonly IPlacedCard[],
  layouts: readonly IDashboardCardLayout[],
  columns: number,
): void {
  // Completeness: exactly one placement per input, in canonical order.
  expect(placed).toHaveLength(layouts.length);
  expect(placed.map((p) => p.id)).toEqual(layouts.map((l) => l.id));

  const occupied = new Set<string>();
  for (const p of placed) {
    // Bounds: the whole rectangle must sit inside the grid.
    expect(p.rowStart).toBeGreaterThanOrEqual(1);
    expect(p.colStart).toBeGreaterThanOrEqual(1);
    expect(p.spanCols).toBeGreaterThanOrEqual(1);
    expect(p.spanRows).toBeGreaterThanOrEqual(1);
    expect(p.colStart + p.spanCols - 1).toBeLessThanOrEqual(columns);

    // Non-overlap: no cell may be claimed twice.
    for (let row = p.rowStart; row < p.rowStart + p.spanRows; row += 1) {
      for (let col = p.colStart; col < p.colStart + p.spanCols; col += 1) {
        const key = `${row}:${col}`;
        expect(occupied.has(key)).toBe(false);
        occupied.add(key);
      }
    }
  }
}

describe("normalizeColumnCount", () => {
  it("coerces unusable column counts to a single column", () => {
    expect(normalizeColumnCount(0)).toBe(1);
    expect(normalizeColumnCount(-3)).toBe(1);
    expect(normalizeColumnCount(Number.NaN)).toBe(1);
    expect(normalizeColumnCount(Number.POSITIVE_INFINITY)).toBe(1);
  });

  it("floors fractional column counts", () => {
    expect(normalizeColumnCount(3.9)).toBe(3);
  });
});

describe("packDashboardLayout", () => {
  it("places mixed spans without overlap, inside bounds, and completely", () => {
    const layouts = [
      card("a", 2, 1),
      card("b", 1, 2),
      card("c", 3, 1),
      card("d", 1, 1),
      card("e", 2, 2),
      card("f", 1, 1),
    ];

    for (const columns of [1, 2, 3, 4, 6]) {
      expectValidPlacement(packDashboardLayout(layouts, columns), layouts, columns);
    }
  });

  it("is deterministic across repeated calls", () => {
    const layouts = [card("a", 2, 1), card("b", 1, 2), card("c", 3, 1)];
    const first = packDashboardLayout(layouts, 4);
    const second = packDashboardLayout(layouts, 4);
    expect(second).toEqual(first);
    expect(signature(second)).toBe(signature(first));
  });

  it("never mutates the canonical input and preserves canonical order", () => {
    const layouts = [card("a", 3, 1), card("b", 2, 1), card("c", 1, 1)];
    const snapshot = layouts.map((l) => ({ ...l }));

    const placed = packDashboardLayout(layouts, 4);

    expect(layouts).toEqual(snapshot);
    expect(placed.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("clamps effective column spans to the available columns", () => {
    const layouts = [card("wide", 6, 1), card("narrow", 1, 1)];

    const placed = packDashboardLayout(layouts, 2);

    expect(placed[0]).toMatchObject({ id: "wide", spanCols: 2, colStart: 1 });
    expect(placed[1]).toMatchObject({ id: "narrow", spanCols: 1 });
    expectValidPlacement(placed, layouts, 2);
  });

  it("backfills a gap, which may reorder cards visually", () => {
    // 4 columns: A=3x1 leaves one free cell on row 1, so C=1x1 fills it and
    // lands visually before B. This is intentional, not a defect.
    const layouts = [card("a", 3, 1), card("b", 2, 1), card("c", 1, 1)];

    const placed = packDashboardLayout(layouts, 4);

    expect(signature(placed)).toBe("a@1,1:3x1 b@2,1:2x1 c@1,4:1x1");
    expect(getVisualOrder(placed).map((p) => p.id)).toEqual(["a", "c", "b"]);
  });

  it("returns an empty placement for an empty layout", () => {
    expect(packDashboardLayout([], 4)).toEqual([]);
  });
});

describe("getVisualOrder", () => {
  it("sorts by row then column without mutating the input", () => {
    const placed = packDashboardLayout(
      [card("a", 3, 1), card("b", 2, 1), card("c", 1, 1)],
      4,
    );
    const snapshot = placed.map((p) => ({ ...p }));

    const visual = getVisualOrder(placed);

    expect(visual.map((p) => p.id)).toEqual(["a", "c", "b"]);
    expect(placed).toEqual(snapshot);
  });
});

describe("visual-order rebasing", () => {
  it("may change placements, so convergence must not be assumed", () => {
    // Regression guard: pack(visualOrder(pack(L))) is NOT required to equal
    // pack(L). Rebasing on visual order changes the packing sequence and can
    // therefore move cards. Any future "stabilise by re-packing" optimisation
    // must not rely on convergence.
    const layouts = [card("a", 2, 1), card("b", 3, 1), card("c", 1, 2)];

    const first = packDashboardLayout(layouts, 4);
    expect(signature(first)).toBe("a@1,1:2x1 b@2,1:3x1 c@1,4:1x2");

    const rebasedInput = getVisualOrder(first).map((p) =>
      card(p.id, p.spanCols, p.spanRows),
    );
    const rebased = packDashboardLayout(rebasedInput, 4);

    expect(signature(rebased)).toBe("a@1,1:2x1 c@1,3:1x2 b@3,1:3x1");
    expect(rebased).not.toEqual(first);
    expectValidPlacement(rebased, rebasedInput, 4);
  });
});
