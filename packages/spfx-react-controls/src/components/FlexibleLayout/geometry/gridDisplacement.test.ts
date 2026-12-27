import { describe, expect, it } from "vitest";
import { FLEXIBLE_LAYOUT_MAX_ROWS } from "../FlexibleLayout.constants";
import type { IFlexibleLayoutGeometry } from "../IFlexibleLayoutGeometry";
import type { IFlexibleLayoutItem } from "../IFlexibleLayoutItem";
import { resolveGrid } from "./gridGeometry";
import { resolveDisplacement } from "./gridDisplacement";

const grid = resolveGrid();

const item = (
  id: string,
  geometry: IFlexibleLayoutGeometry,
  constraints?: IFlexibleLayoutItem["constraints"],
): IFlexibleLayoutItem => ({ id, geometry, data: {}, constraints });

describe("resolveDisplacement (hybrid owner policy)", () => {
  it("returns a plain move when the target is free", () => {
    const items = [item("a", { x: 0, y: 0, width: 12, height: 4 })];
    const result = resolveDisplacement(
      { x: 0, y: 8, width: 6, height: 4 },
      item("b", { x: 0, y: 4, width: 6, height: 4 }),
      grid,
      items,
    );
    expect(result.kind).toBe("push");
    expect(result.changes).toEqual([
      { id: "b", geometry: { x: 0, y: 8, width: 6, height: 4 } },
    ]);
  });

  it("swaps two equal-size widgets in the same row", () => {
    const items = [
      item("left", { x: 0, y: 0, width: 6, height: 4 }),
      item("right", { x: 6, y: 0, width: 6, height: 4 }),
    ];
    const result = resolveDisplacement(
      { x: 6, y: 0, width: 6, height: 4 },
      item("left", items[0].geometry),
      grid,
      items,
    );
    expect(result.kind).toBe("swap");
    expect(result.changes).toEqual([
      { id: "left", geometry: { x: 6, y: 0, width: 6, height: 4 } },
      { id: "right", geometry: { x: 0, y: 0, width: 6, height: 4 } },
    ]);
  });

  it("swaps when the occupant fits exactly into the dragged rectangle", () => {
    // Drag the small widget exactly onto the big one: they exchange places.
    const items = [item("big", { x: 0, y: 0, width: 8, height: 6 })];
    const result = resolveDisplacement(
      { x: 0, y: 0, width: 8, height: 6 },
      item("small", { x: 8, y: 6, width: 4, height: 2 }),
      grid,
      items,
    );
    expect(result.kind).toBe("swap");
    expect(result.changes).toEqual([
      { id: "small", geometry: { x: 0, y: 0, width: 8, height: 6 } },
      { id: "big", geometry: { x: 8, y: 6, width: 4, height: 2 } },
    ]);
  });

  it("pushes the occupant down when it does not fit inside the target", () => {
    const items = [item("narrow", { x: 0, y: 0, width: 4, height: 4 }, { maxWidth: 4 })];
    const result = resolveDisplacement(
      { x: 0, y: 2, width: 6, height: 4 },
      item("wide", { x: 6, y: 8, width: 6, height: 4 }),
      grid,
      items,
    );
    expect(result.kind).toBe("push");
    const narrow = result.changes.find((change) => change.id === "narrow");
    expect(narrow?.geometry.width).toBe(4); // never resized
    // Pushed down until it clears the dragged rectangle (rows 2..5): y = 6.
    expect(narrow?.geometry.y).toBe(6);
  });

  it("pushes down and cascades through a packed column", () => {
    // mid (rows 4..6) and low (rows 7..9); dragging onto rows 2..5 pushes
    // mid below the drop, which then pushes low down. Deterministic result.
    const items = [
      item("mid", { x: 0, y: 4, width: 6, height: 3 }),
      item("low", { x: 0, y: 7, width: 6, height: 3 }),
    ];
    const result = resolveDisplacement(
      { x: 0, y: 2, width: 6, height: 4 },
      item("dropped", { x: 6, y: 0, width: 6, height: 4 }),
      grid,
      items,
    );
    expect(result.kind).toBe("push");
    expect([...result.changes].sort((a, b) => (a.id < b.id ? -1 : 1))).toEqual([
      { id: "dropped", geometry: { x: 0, y: 2, width: 6, height: 4 } },
      { id: "low", geometry: { x: 0, y: 9, width: 6, height: 3 } },
      { id: "mid", geometry: { x: 0, y: 6, width: 6, height: 3 } },
    ]);
  });

  it("pushes an upper occupant down through the dragged widget when needed", () => {
    // Dragging onto a widget that starts above the drop relocates it below:
    // pass-through is transient and the result is deterministic.
    const items = [item("above", { x: 0, y: 0, width: 6, height: 4 })];
    const result = resolveDisplacement(
      { x: 0, y: 1, width: 6, height: 3 },
      item("mover", { x: 6, y: 0, width: 6, height: 3 }),
      grid,
      items,
    );
    expect(result.kind).toBe("push");
    expect(result.changes).toEqual([
      { id: "above", geometry: { x: 0, y: 4, width: 6, height: 4 } },
      { id: "mover", geometry: { x: 0, y: 1, width: 6, height: 3 } },
    ]);
  });

  it("reports blocked when the cascade would exceed the bounded rows", () => {
    const items = [
      item("tall", { x: 0, y: FLEXIBLE_LAYOUT_MAX_ROWS - 5, width: 6, height: 5 }),
    ];
    const result = resolveDisplacement(
      { x: 0, y: FLEXIBLE_LAYOUT_MAX_ROWS - 7, width: 6, height: 5 },
      item("mover", { x: 6, y: 0, width: 6, height: 4 }),
      grid,
      items,
    );
    expect(result.kind).toBe("blocked");
    expect(result.changes).toEqual([]);
  });

  it("skips the swap when allowSwap is false (resize growth)", () => {
    // Equal-size neighbour would swap on a move, but a resize only pushes.
    const items = [
      item("left", { x: 0, y: 0, width: 6, height: 4 }),
      item("right", { x: 6, y: 0, width: 6, height: 4 }),
    ];
    const result = resolveDisplacement(
      { x: 6, y: 0, width: 6, height: 8 },
      item("left", items[0].geometry),
      grid,
      items,
      { allowSwap: false },
    );
    expect(result.kind).toBe("push");
    const right = result.changes.find((change) => change.id === "right");
    expect(right?.geometry.y).toBe(8); // pushed below the grown item
    expect(right?.geometry.x).toBe(6); // never relocated horizontally
  });

  it("never mutates the input items", () => {
    const items = [
      item("a", { x: 0, y: 0, width: 6, height: 4 }),
      item("b", { x: 6, y: 0, width: 6, height: 4 }),
      item("c", { x: 0, y: 4, width: 6, height: 4 }),
    ];
    const snapshot = JSON.stringify(items);
    resolveDisplacement(
      { x: 6, y: 0, width: 6, height: 4 },
      item("a", items[0].geometry),
      grid,
      items,
    );
    resolveDisplacement(
      { x: 0, y: 2, width: 6, height: 4 },
      item("d", { x: 6, y: 8, width: 6, height: 4 }),
      grid,
      items,
    );
    expect(JSON.stringify(items)).toBe(snapshot);
  });
});