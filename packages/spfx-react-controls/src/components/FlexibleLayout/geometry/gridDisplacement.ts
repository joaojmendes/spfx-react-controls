import { FLEXIBLE_LAYOUT_MAX_ROWS } from "../FlexibleLayout.constants";
import type { IFlexibleLayoutDisplacement } from "../IFlexibleLayoutDisplacement";
import type { IFlexibleLayoutGeometry } from "../IFlexibleLayoutGeometry";
import type { IFlexibleLayoutItem } from "../IFlexibleLayoutItem";
import type { IFlexibleLayoutResolvedGrid } from "../IFlexibleLayoutResolvedGrid";
import {
  rectanglesOverlap,
  resolveConstraints,
  sortInReadingOrder,
} from "./gridGeometry";

/** True when rectangle `inner` fits entirely inside rectangle `outer`. */
const fitsInside = (inner: IFlexibleLayoutGeometry, outer: IFlexibleLayoutGeometry): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

/** True when the occupant's span constraints accept the swap target span. */
const swapSpanAllowed = (
  occupant: IFlexibleLayoutItem,
  target: IFlexibleLayoutGeometry,
  grid: IFlexibleLayoutResolvedGrid,
): boolean => {
  const resolved = resolveConstraints(occupant.constraints, grid);
  return (
    target.width >= resolved.minWidth &&
    target.width <= resolved.maxWidth &&
    target.height >= resolved.minHeight &&
    target.height <= resolved.maxHeight
  );
};

/**
 * Deterministic push-down: repeatedly find the first overlapping pair in
 * canonical reading order and move the lower item of the pair down one row
 * (the dragged item is never moved; when the pair is (above, dragged) the
 * upper item is pushed down through the dragged rectangle). Pass-through is
 * transient only — the loop settles when no pair overlaps anymore, so an
 * occupant can always be relocated below the dropped widget. Returns the
 * changed geometries (dragged included), or undefined when the cascade
 * cannot settle within the bounded rows.
 */
const pushDown = (
  candidate: IFlexibleLayoutGeometry,
  draggedId: string,
  items: readonly IFlexibleLayoutItem[],
): Array<{ id: string; geometry: IFlexibleLayoutGeometry }> | undefined => {
  const rects = new Map<string, IFlexibleLayoutGeometry>();
  for (const item of items) rects.set(item.id, { ...item.geometry });
  rects.set(draggedId, { ...candidate });

  // Stable total order for deterministic pair scanning (dragged included,
  // deduplicated because the controlled list normally already contains it).
  const ids = [...new Set([...items.map((item) => item.id), draggedId])];
  const orderIds = sortInReadingOrder(ids.map((id) => ({ id, geometry: rects.get(id)! }))).map(
    (entry) => entry.id,
  );

  // Each iteration pushes exactly one item down one row; every pushed y is
  // strictly increasing and bounded, so this terminates or reports blocked.
  const maxIterations = (FLEXIBLE_LAYOUT_MAX_ROWS + 1) * (orderIds.length + 1);
  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    let moved = false;
    outer: for (let i = 0; i < orderIds.length; i += 1) {
      for (let j = i + 1; j < orderIds.length; j += 1) {
        const idA = orderIds[i];
        const idB = orderIds[j];
        if (!rectanglesOverlap(rects.get(idA)!, rects.get(idB)!)) continue;
        // Push the lower item of the pair; when the dragged item is the
        // lower one, push the upper item down through it.
        const moverId = idB === draggedId ? idA : idB;
        const mover = rects.get(moverId)!;
        const next = { ...mover, y: mover.y + 1 };
        if (next.y + next.height > FLEXIBLE_LAYOUT_MAX_ROWS) return undefined;
        rects.set(moverId, next);
        moved = true;
        break outer;
      }
    }
    if (!moved) {
      const changes: Array<{ id: string; geometry: IFlexibleLayoutGeometry }> = [];
      // The dragged item is reported even when absent from the items list.
      for (const id of ids) {
        const original = items.find((entry) => entry.id === id);
        const next = rects.get(id)!;
        if (
          !original ||
          next.x !== original.geometry.x ||
          next.y !== original.geometry.y ||
          next.width !== original.geometry.width ||
          next.height !== original.geometry.height
        ) {
          changes.push({ id, geometry: next });
        }
      }
      return changes;
    }
  }
  return undefined;
};

export interface IResolveDisplacementOptions {
  /**
   * Allow the swap strategy when one occupant fits inside the candidate
   * (move gestures). Resize gestures pass false: swapping would silently
   * move a widget to an unrelated location, so growth only pushes down.
   */
  allowSwap?: boolean;
}

/**
 * Hybrid displacement policy for occupied drops (owner decision,
 * 2026-12-23): when exactly ONE widget is in the way and it fits entirely
 * inside the dragged rectangle without violating its own span constraints,
 * the two exchange places (swap) — unless `allowSwap` is false. Otherwise
 * the occupants are pushed down deterministically (later items in reading
 * order move down one row at a time, cascading). Returns `blocked` when
 * the cascade cannot settle within the bounded rows. Pure; never mutates
 * inputs. The candidate itself must already be bounds- and
 * constraint-valid — this function only resolves occupancy.
 */
export const resolveDisplacement = (
  candidate: IFlexibleLayoutGeometry,
  dragged: Pick<IFlexibleLayoutItem, "id" | "geometry">,
  grid: IFlexibleLayoutResolvedGrid,
  items: readonly IFlexibleLayoutItem[],
  options: IResolveDisplacementOptions = {},
): IFlexibleLayoutDisplacement => {
  const occupants = sortInReadingOrder(
    items.filter(
      (item) => item.id !== dragged.id && rectanglesOverlap(item.geometry, candidate),
    ),
  );
  if (occupants.length === 0) {
    return { kind: "push", changes: [{ id: dragged.id, geometry: candidate }] };
  }
  if (
    options.allowSwap !== false &&
    occupants.length === 1 &&
    fitsInside(occupants[0].geometry, candidate) &&
    swapSpanAllowed(occupants[0], candidate, grid)
  ) {
    return {
      kind: "swap",
      changes: [
        { id: dragged.id, geometry: candidate },
        { id: occupants[0].id, geometry: dragged.geometry },
      ],
    };
  }
  const pushed = pushDown(candidate, dragged.id, items);
  if (!pushed) return { kind: "blocked", changes: [] };
  return { kind: "push", changes: pushed };
};