import { describe, expect, it } from "vitest";
import type { IFlexibleLayoutConstraints } from "../IFlexibleLayoutConstraints";
import type { IFlexibleLayoutGeometry } from "../IFlexibleLayoutGeometry";
import {
  FLEXIBLE_LAYOUT_MAX_ITEMS,
  FLEXIBLE_LAYOUT_MAX_ROWS,
  canPlace,
  clampGeometry,
  findFreeRect,
  isGeometryValid,
  projectLayout,
  rectanglesOverlap,
  resolveConstraints,
  resolveGrid,
  sortInReadingOrder,
} from "./gridGeometry";

const grid = resolveGrid(); // 12 cols / 40px / 12px (ADR-1 defaults)

const geom = (x: number, y: number, width: number, height: number): IFlexibleLayoutGeometry => ({
  x,
  y,
  width,
  height,
});

const item = (id: string, geometry: IFlexibleLayoutGeometry, constraints?: IFlexibleLayoutConstraints) => ({
  id,
  geometry,
  constraints,
});

/** Independent occupancy checker used across tests to assert non-overlap. */
const occupiedCells = (geometry: IFlexibleLayoutGeometry): string[] => {
  const cells: string[] = [];
  for (let row = geometry.y; row < geometry.y + geometry.height; row += 1) {
    for (let col = geometry.x; col < geometry.x + geometry.width; col += 1) {
      cells.push(`${row}:${col}`);
    }
  }
  return cells;
};

describe("resolveGrid", () => {
  it("falls back to the MVP defaults for missing or invalid values", () => {
    expect(resolveGrid()).toEqual({ columns: 12, rowHeight: 40, gap: 12, rowGap: 12, columnGap: 12 });
    expect(resolveGrid({ columns: 0, rowHeight: Number.NaN, gap: -5 })).toEqual({
      columns: 12,
      rowHeight: 40,
      gap: 12,
      rowGap: 12,
      columnGap: 12,
    });
    expect(resolveGrid({ columns: 8.9 })).toEqual({
      columns: 8,
      rowHeight: 40,
      gap: 12,
      rowGap: 12,
      columnGap: 12,
    });
  });

  it("keeps valid custom values", () => {
    expect(resolveGrid({ columns: 6, rowHeight: 32, gap: 8 })).toEqual({
      columns: 6,
      rowHeight: 32,
      gap: 8,
      rowGap: 8,
      columnGap: 8,
    });
  });

  it("accepts a zero gap for flush widgets", () => {
    expect(resolveGrid({ gap: 0 })).toEqual({ columns: 12, rowHeight: 40, gap: 0, rowGap: 0, columnGap: 0 });
    expect(resolveGrid({ gap: 0.9 })).toEqual({ columns: 12, rowHeight: 40, gap: 0, rowGap: 0, columnGap: 0 });
  });

  it("applies independent rowGap/columnGap overrides on top of the shared gap", () => {
    expect(resolveGrid({ gap: 8, rowGap: 20, columnGap: 0 })).toEqual({
      columns: 12,
      rowHeight: 40,
      gap: 8,
      rowGap: 20,
      columnGap: 0,
    });
    // Invalid overrides fall back to the resolved shared gap.
    expect(resolveGrid({ gap: 8, rowGap: -3, columnGap: Number.NaN })).toEqual({
      columns: 12,
      rowHeight: 40,
      gap: 8,
      rowGap: 8,
      columnGap: 8,
    });
  });
});

describe("isGeometryValid", () => {
  it("accepts geometry inside the grid", () => {
    expect(isGeometryValid(geom(0, 0, 12, 1), grid)).toBe(true);
    expect(isGeometryValid(geom(8, 199, 4, 1), grid)).toBe(true);
  });

  it("rejects out-of-bounds, non-integer, negative and empty spans", () => {
    expect(isGeometryValid(geom(11, 0, 2, 1), grid)).toBe(false); // x + width > 12
    expect(isGeometryValid(geom(0, FLEXIBLE_LAYOUT_MAX_ROWS, 1, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(-1, 0, 1, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(0, -1, 1, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(0.5, 0, 1, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(0, 0, 1.5, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(0, 0, 0, 1), grid)).toBe(false);
    expect(isGeometryValid(geom(0, 0, 1, 0), grid)).toBe(false);
  });
});

describe("rectanglesOverlap", () => {
  it("detects shared cells", () => {
    expect(rectanglesOverlap(geom(0, 0, 4, 4), geom(3, 3, 4, 4))).toBe(true);
    expect(rectanglesOverlap(geom(0, 0, 4, 4), geom(4, 0, 4, 4))).toBe(false); // touching is not overlap
    expect(rectanglesOverlap(geom(0, 0, 4, 4), geom(0, 4, 4, 4))).toBe(false);
  });

  it("is symmetric", () => {
    const a = geom(2, 2, 3, 3);
    const b = geom(4, 4, 5, 5);
    expect(rectanglesOverlap(a, b)).toBe(rectanglesOverlap(b, a));
  });
});

describe("resolveConstraints", () => {
  it("defaults to full-width, min-span-1, unbounded height", () => {
    const resolved = resolveConstraints(undefined, grid);
    expect(resolved).toEqual({
      minWidth: 1,
      maxWidth: 12,
      minHeight: 1,
      maxHeight: Number.MAX_SAFE_INTEGER,
      movable: true,
      resizable: true,
    });
  });

  it("clamps span constraints into [1, columns]", () => {
    const resolved = resolveConstraints({ minWidth: 0, maxWidth: 99, minHeight: -3 }, grid);
    expect(resolved.minWidth).toBe(1);
    expect(resolved.maxWidth).toBe(12);
    expect(resolved.minHeight).toBe(1);
  });

  it("honors explicit flags", () => {
    const resolved = resolveConstraints({ movable: false, resizable: false }, grid);
    expect(resolved.movable).toBe(false);
    expect(resolved.resizable).toBe(false);
  });
});

describe("canPlace", () => {
  const items = [item("a", geom(0, 0, 12, 4)), item("b", geom(0, 4, 6, 4))];

  it("accepts a placement that is in bounds and free", () => {
    expect(canPlace(geom(0, 8, 12, 2), undefined, grid, items)).toBe(true);
    expect(canPlace(geom(6, 4, 6, 4), undefined, grid, items)).toBe(true);
  });

  it("rejects overlaps and out-of-bounds candidates", () => {
    expect(canPlace(geom(0, 0, 12, 4), undefined, grid, items)).toBe(false); // overlaps a
    expect(canPlace(geom(4, 4, 6, 4), undefined, grid, items)).toBe(false); // overlaps b (cols 0-5)
    expect(canPlace(geom(6, 0, 7, 1), undefined, grid, items)).toBe(false); // out of bounds
  });

  it("ignores the item being moved when ignoreId is given", () => {
    expect(canPlace(geom(0, 0, 12, 4), undefined, grid, items, "a")).toBe(true);
    expect(canPlace(geom(0, 0, 12, 4), undefined, grid, items, "b")).toBe(false);
  });

  it("enforces per-item span constraints", () => {
    const constraints = { minWidth: 4, maxWidth: 6 } as const;
    expect(canPlace(geom(0, 8, 3, 1), constraints, grid, items)).toBe(false); // < minWidth
    expect(canPlace(geom(0, 8, 7, 1), constraints, grid, items)).toBe(false); // > maxWidth
    expect(canPlace(geom(0, 8, 4, 1), constraints, grid, items)).toBe(true);
  });
});

describe("clampGeometry", () => {
  it("keeps already-valid geometry unchanged", () => {
    const geometry = geom(2, 3, 5, 4);
    expect(clampGeometry(geometry, undefined, grid)).toEqual(geometry);
  });

  it("pulls oversized widths back inside the grid", () => {
    expect(clampGeometry(geom(10, 0, 8, 2), undefined, grid)).toEqual(geom(4, 0, 8, 2));
    expect(clampGeometry(geom(0, 0, 99, 2), undefined, grid)).toEqual(geom(0, 0, 12, 2));
  });

  it("enforces min/max span constraints", () => {
    expect(clampGeometry(geom(0, 0, 2, 2), { minWidth: 4 }, grid)).toEqual(geom(0, 0, 4, 2));
    expect(clampGeometry(geom(0, 0, 9, 2), { maxWidth: 5 }, grid)).toEqual(geom(0, 0, 5, 2));
    expect(clampGeometry(geom(0, 0, 4, 99), { maxHeight: 6 }, grid)).toEqual(geom(0, 0, 4, 6));
  });

  it("coerces non-integer and negative inputs deterministically", () => {
    expect(clampGeometry(geom(-3, -3, 1.7, 0.4), undefined, grid)).toEqual(geom(0, 0, 1, 1));
  });
});

describe("findFreeRect", () => {
  it("returns (0,0) for an empty canvas", () => {
    expect(findFreeRect(12, 4, undefined, grid, [])).toEqual(geom(0, 0, 12, 4));
  });

  it("scans row-major around occupied regions", () => {
    const items = [item("a", geom(0, 0, 12, 4))];
    expect(findFreeRect(4, 2, undefined, grid, items)).toEqual(geom(0, 4, 4, 2));
  });

  it("fits into intentional whitespace without backfilling earlier rows", () => {
    // MVP policy: no dense packing. Row 0-3 is full; item must go below it.
    const items = [item("a", geom(0, 0, 6, 4)), item("b", geom(6, 0, 6, 4))];
    expect(findFreeRect(6, 4, undefined, grid, items)).toEqual(geom(0, 4, 6, 4));
  });

  it("excludes the ignored item when re-placing a moved item", () => {
    const items = [item("a", geom(0, 0, 12, 4))];
    expect(findFreeRect(12, 4, undefined, grid, items, "a")).toEqual(geom(0, 0, 12, 4));
  });

  it("respects constraints and returns undefined when nothing fits", () => {
    const items = [item("a", geom(0, 0, 12, FLEXIBLE_LAYOUT_MAX_ROWS))];
    expect(findFreeRect(1, 1, undefined, grid, items)).toBeUndefined();
    expect(findFreeRect(13, 1, undefined, grid, [])).toBeUndefined(); // wider than grid
    expect(findFreeRect(0, 1, undefined, grid, [])).toBeUndefined();
  });
});

describe("sortInReadingOrder", () => {
  it("orders by row, then column, then id; does not mutate the input", () => {
    const items = [
      item("z", geom(0, 4, 1, 1)),
      item("b", geom(4, 0, 1, 1)),
      item("a", geom(0, 0, 1, 1)),
      item("c", geom(2, 0, 1, 1)),
    ];
    const frozen = Object.freeze(items.map((i) => ({ ...i })));
    expect(sortInReadingOrder(items).map((i) => i.id)).toEqual(["a", "c", "b", "z"]);
    expect(items.map((i) => i.id)).toEqual(["z", "b", "a", "c"]); // input untouched
    expect(frozen).toHaveLength(4);
  });
});

describe("projectLayout", () => {
  it("returns the canonical geometry when target columns match", () => {
    const items = [item("a", geom(0, 0, 12, 4)), item("b", geom(0, 4, 4, 4))];
    const projected = projectLayout(items, grid, 12);
    expect(projected.map((p) => p.geometry)).toEqual([geom(0, 0, 12, 4), geom(0, 4, 4, 4)]);
  });

  it("stacks every widget full width on projected rungs", () => {
    const items = [item("a", geom(9, 0, 12, 4)), item("b", geom(0, 8, 8, 2))];
    const projected = projectLayout(items, grid, 4);
    // Projected widths always fill the full projected grid — no half-width
    // widgets or holes on narrow canvases.
    expect(projected[0].geometry).toEqual(geom(0, 0, 4, 4));
    expect(projected[1].geometry).toEqual(geom(0, 4, 4, 2));
  });

  it("stacks partial-span widgets full width in reading order", () => {
    // b keeps a partial span on the canonical 12 columns; projected to 8 it
    // must fill the full width and stack below a.
    const items = [
      item("a", geom(0, 0, 4, 2)),
      item("b", geom(4, 2, 4, 2)),
    ];
    const projected = projectLayout(items, grid, 8);
    expect(projected.map((p) => p.geometry)).toEqual([geom(0, 0, 8, 2), geom(0, 2, 8, 2)]);
  });

  it("keeps reading order (y, x, id) and resolves collisions by moving down", () => {
    // Both items clamp to full width at 1 column; the second must move below.
    const items = [
      item("second", geom(6, 0, 6, 2)),
      item("first", geom(0, 0, 6, 2)),
    ];
    const projected = projectLayout(items, grid, 1);
    expect(projected.map((p) => p.item.id)).toEqual(["first", "second"]);
    expect(projected[0].geometry).toEqual(geom(0, 0, 1, 2));
    expect(projected[1].geometry).toEqual(geom(0, 2, 1, 2)); // moved down, no overlap
  });

  it("never overlaps: every projected pair satisfies the occupancy invariant", () => {
    const items = [
      item("a", geom(0, 0, 12, 3)),
      item("b", geom(0, 2, 8, 3)),
      item("c", geom(8, 2, 4, 3)),
      item("d", geom(2, 5, 10, 2)),
    ];
    const seen = new Set<string>();
    for (const { geometry } of projectLayout(items, grid, 4)) {
      expect(isGeometryValid(geometry, { ...grid, columns: 4 })).toBe(true);
      for (const cell of occupiedCells(geometry)) {
        expect(seen.has(cell)).toBe(false);
        seen.add(cell);
      }
    }
  });

  it("does not mutate the input items", () => {
    const items = [item("a", geom(9, 0, 12, 4))];
    const snapshot = JSON.parse(JSON.stringify(items));
    projectLayout(items, grid, 8);
    expect(items).toEqual(snapshot);
  });
});

describe("MVP document bounds", () => {
  it("caps rows at FLEXIBLE_LAYOUT_MAX_ROWS", () => {
    expect(isGeometryValid(geom(0, FLEXIBLE_LAYOUT_MAX_ROWS - 1, 1, 1), grid)).toBe(true);
    expect(isGeometryValid(geom(0, FLEXIBLE_LAYOUT_MAX_ROWS - 1, 1, 2), grid)).toBe(false);
  });

  it("documents the MVP item cap constant", () => {
    expect(FLEXIBLE_LAYOUT_MAX_ITEMS).toBe(100);
  });
});