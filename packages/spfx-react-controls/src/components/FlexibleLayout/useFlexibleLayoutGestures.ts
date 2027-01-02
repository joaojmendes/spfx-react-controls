import * as React from "react";
import type { IFlexibleLayoutDisplacementMode } from "./IFlexibleLayoutDisplacementMode";
import type { IFlexibleLayoutGesture } from "./IFlexibleLayoutGesture";
import type { IFlexibleLayoutGeometry } from "./IFlexibleLayoutGeometry";
import type { IFlexibleLayoutResolvedGrid } from "./IFlexibleLayoutResolvedGrid";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";
import { resolveDisplacement } from "./geometry/gridDisplacement";
import { canPlace, isGeometryValid } from "./geometry/gridGeometry";

/** Keyboard direction mapped to a one-cell delta. */
const KEY_DELTAS: Record<string, { dx: number; dy: number }> = {
  ArrowLeft: { dx: -1, dy: 0 },
  ArrowRight: { dx: 1, dy: 0 },
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
};

interface IActiveGestureState<T> {
  gesture: IFlexibleLayoutGesture;
  startClientX: number;
  startClientY: number;
  /**
   * +1 in LTR, -1 in RTL: canvas x grows from the inline start, so pointer
   * deltas along the inline axis invert in right-to-left containers.
   */
  inlineDirection: 1 | -1;
  sourceElement: HTMLElement;
  item: IFlexibleLayoutItem<T>;
}

export interface IUseFlexibleLayoutGesturesParams<T> {
  items: readonly IFlexibleLayoutItem<T>[];
  grid: IFlexibleLayoutResolvedGrid;
  /** Canvas container element; pixel <-> grid conversion uses its width. */
  canvasRef: React.RefObject<HTMLElement>;
  onLayoutChange?: (items: readonly IFlexibleLayoutItem<T>[]) => void;
  /** Drop policy for occupied slots; defaults to "hybrid" (owner decision). */
  displacementMode?: IFlexibleLayoutDisplacementMode;
}

export interface IFlexibleLayoutGestures<T> {
  /** The single in-flight gesture, if any (preview + validity). */
  gesture: IFlexibleLayoutGesture | undefined;
  /** Short screen-reader announcement of the last gesture outcome. */
  announcement: string;
  startDrag: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
  ) => void;
  startResize: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge,
  ) => void;
  /** Keyboard alternative for the move/resize handles (doc §6). */
  onHandleKeyDown: (
    event: React.KeyboardEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge | "move",
  ) => void;
  /** Effective render geometry for an item (gesture candidate wins). */
  renderGeometryFor: (item: IFlexibleLayoutItem<T>) => IFlexibleLayoutGeometry;
}

/**
 * Transient drag/resize gesture state for the FlexibleLayout canvas (ADR-4,
 * doc §6). One gesture at a time; pointer moves only update the preview —
 * a valid release emits exactly one committed `onLayoutChange`, an invalid
 * release / Escape reverts to the origin geometry. The pure engine
 * (`canPlace`) owns all validity rules; gestures never mutate items.
 */
export const useFlexibleLayoutGestures = <T,>({
  items,
  grid,
  canvasRef,
  onLayoutChange,
  displacementMode = "hybrid",
}: IUseFlexibleLayoutGesturesParams<T>): IFlexibleLayoutGestures<T> => {
  const [gesture, setGesture] = React.useState<IFlexibleLayoutGesture | undefined>(undefined);
  const [announcement, setAnnouncement] = React.useState("");
  const activeRef = React.useRef<IActiveGestureState<T> | null>(null);

  // Latest props for window listeners registered at gesture start.
  const itemsRef = React.useRef(items);
  itemsRef.current = items;
  const onLayoutChangeRef = React.useRef(onLayoutChange);
  onLayoutChangeRef.current = onLayoutChange;

  /**
   * Pixel pitch of one grid cell (track size + gap), measured live from the
   * canvas container. `data-flexible-layout-grid-width` is an optional test
   * seam that overrides the measured width deterministically.
   */
  const cellPitch = React.useCallback((): { pitchX: number; pitchY: number } => {
    const element = canvasRef.current;
    const override = element?.getAttribute("data-flexible-layout-grid-width");
    const parsed = override !== null && override !== undefined ? Number(override) : NaN;
    const width = Number.isFinite(parsed) && parsed > 0 ? parsed : element?.getBoundingClientRect().width ?? 0;
    const trackWidth =
      width > 0 ? (width - grid.columnGap * (grid.columns - 1)) / grid.columns : 0;
    return {
      pitchX: trackWidth + grid.columnGap,
      pitchY: grid.rowHeight + grid.rowGap,
    };
  }, [canvasRef, grid.columns, grid.columnGap, grid.rowGap, grid.rowHeight]);

  const finishGesture = React.useCallback((commit: boolean) => {
    const active = activeRef.current;
    if (!active) return;
    activeRef.current = null;
    const { gesture: current, item, sourceElement } = active;
    if (commit && current.valid) {
      const displacement = current.displacement;
      const changed = new Map(
        (displacement?.changes ?? [{ id: item.id, geometry: current.candidateGeometry }]).map(
          (change) => [change.id, change.geometry],
        ),
      );
      onLayoutChangeRef.current?.(
        itemsRef.current.map((entry) => {
          const geometry = changed.get(entry.id);
          return geometry ? { ...entry, geometry } : entry;
        }),
      );
      const displacedIds = (displacement?.changes ?? [])
        .map((change) => change.id)
        .filter((id) => id !== item.id);
      const suffix =
        displacedIds.length === 0
          ? ""
          : displacement?.kind === "swap"
            ? ` Swapped with ${displacedIds.join(", ")}.`
            : ` Moved ${displacedIds.join(", ")} down to make room.`;
      const verb = current.kind === "move" ? "Moved" : "Resized";
      setAnnouncement(
        `${verb} ${item.label ?? item.id} to column ${current.candidateGeometry.x + 1}, row ${
          current.candidateGeometry.y + 1
        }, ${current.candidateGeometry.width} by ${current.candidateGeometry.height}.${suffix}`,
      );
    } else if (!commit) {
      setAnnouncement(`Cancelled move of ${item.label ?? item.id}.`);
    } else {
      setAnnouncement(`Invalid position for ${item.label ?? item.id}; reverted.`);
    }
    setGesture(undefined);
    // Focus returns to the initiating handle after cancel/drop (doc §6).
    if (typeof sourceElement.focus === "function" && document.contains(sourceElement)) {
      sourceElement.focus();
    }
  }, []);

  const endGesture = React.useCallback(() => finishGesture(true), [finishGesture]);

  React.useEffect(() => {
    const handlePointerMove = (event: PointerEvent): void => {
      const active = activeRef.current;
      if (!active) return;
      const { pitchX, pitchY } = cellPitch();
      const dxCells =
        pitchX > 0
          ? Math.round(((event.clientX - active.startClientX) * active.inlineDirection) / pitchX)
          : 0;
      const dyCells = pitchY > 0 ? Math.round((event.clientY - active.startClientY) / pitchY) : 0;
      const origin = active.gesture.originGeometry;
      const kind = active.gesture.kind;
      const edge = active.gesture.edge;
      const candidate: IFlexibleLayoutGeometry =
        kind === "move"
          ? {
              x: Math.min(Math.max(origin.x + dxCells, 0), grid.columns - origin.width),
              y: Math.max(origin.y + dyCells, 0),
              width: origin.width,
              height: origin.height,
            }
          : {
              x: origin.x,
              y: origin.y,
              width: edge === "bottom" ? origin.width : origin.width + dxCells,
              height: edge === "right" ? origin.height : origin.height + dyCells,
            };
      const previous = active.gesture;
      const unchanged =
        candidate.x === previous.candidateGeometry.x &&
        candidate.y === previous.candidateGeometry.y &&
        candidate.width === previous.candidateGeometry.width &&
        candidate.height === previous.candidateGeometry.height;
      if (unchanged && previous.displacement) return;
      const free = canPlace(candidate, active.item.constraints, grid, itemsRef.current, active.item.id);
      let valid = free;
      let displacement: IFlexibleLayoutGesture["displacement"];
      // Occupied drops: move gestures may swap or push; resize gestures only
      // push down (a swap would relocate a widget to an unrelated spot).
      // The dragged item's own span constraints still apply in both cases.
      const spansOk = canPlace(candidate, active.item.constraints, grid, []);
      if (!free && spansOk && displacementMode === "hybrid" && isGeometryValid(candidate, grid)) {
        const resolved = resolveDisplacement(candidate, active.item, grid, itemsRef.current, {
          allowSwap: kind === "move",
        });
        displacement = resolved;
        valid = resolved.kind !== "blocked";
      }
      const next: IFlexibleLayoutGesture = {
        ...previous,
        candidateGeometry: candidate,
        valid,
        displacement,
      };
      active.gesture = next;
      setGesture(next);
    };
    const handlePointerUp = (): void => endGesture();
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && activeRef.current) {
        event.preventDefault();
        finishGesture(false);
      }
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cellPitch, displacementMode, endGesture, finishGesture, grid]);

  // Release any in-flight gesture when the canvas unmounts or edit mode ends.
  React.useEffect(() => {
    return () => {
      if (activeRef.current) finishGesture(false);
    };
  }, [finishGesture]);

  const beginGesture = React.useCallback(
    (
      event: React.PointerEvent<HTMLElement>,
      item: IFlexibleLayoutItem<T>,
      kind: IFlexibleLayoutGesture["kind"],
      edge: IFlexibleLayoutResizeEdge | undefined,
    ): void => {
      if (activeRef.current) return; // one gesture at a time
      event.preventDefault();
      event.stopPropagation();
      const canvas = canvasRef.current;
      const isRtl =
        canvas !== null && window.getComputedStyle(canvas).direction === "rtl";
      const inlineDirection: 1 | -1 = isRtl ? -1 : 1;
      activeRef.current = {
        item,
        sourceElement: event.currentTarget,
        startClientX: event.clientX,
        startClientY: event.clientY,
        inlineDirection,
        gesture: {
          itemId: item.id,
          kind,
          edge,
          originGeometry: item.geometry,
          candidateGeometry: item.geometry,
          valid: true,
        },
      };
      setAnnouncement("");
      setGesture(activeRef.current.gesture);
    },
    [canvasRef],
  );

  const startDrag = React.useCallback(
    (event: React.PointerEvent<HTMLElement>, item: IFlexibleLayoutItem<T>): void => {
      beginGesture(event, item, "move", undefined);
    },
    [beginGesture],
  );

  const startResize = React.useCallback(
    (
      event: React.PointerEvent<HTMLElement>,
      item: IFlexibleLayoutItem<T>,
      edge: IFlexibleLayoutResizeEdge,
    ): void => {
      beginGesture(event, item, "resize", edge);
    },
    [beginGesture],
  );

  const onHandleKeyDown = React.useCallback(
    (
      event: React.KeyboardEvent<HTMLElement>,
      item: IFlexibleLayoutItem<T>,
      edge: IFlexibleLayoutResizeEdge | "move",
    ): void => {
      const delta = KEY_DELTAS[event.key];
      if (!delta) return;
      event.preventDefault();
      const origin = item.geometry;
      // Arrow keys follow the visual axis: in RTL containers the horizontal
      // deltas invert so ArrowRight moves toward the inline start.
      const canvas = canvasRef.current;
      const inlineSign: 1 | -1 =
        canvas !== null && window.getComputedStyle(canvas).direction === "rtl" ? -1 : 1;
      const dx = delta.dx * inlineSign;
      const candidate: IFlexibleLayoutGeometry =
        edge === "move"
          ? {
              x: Math.min(Math.max(origin.x + dx, 0), grid.columns - origin.width),
              y: Math.max(origin.y + delta.dy, 0),
              width: origin.width,
              height: origin.height,
            }
          : {
              x: origin.x,
              y: origin.y,
              // Each handle only changes its own dimension(s): right/both
              // change width, bottom/both change height.
              width:
                edge === "right" || edge === "both" ? origin.width + dx : origin.width,
              height:
                edge === "bottom" || edge === "both" ? origin.height + delta.dy : origin.height,
            };
      if (
        candidate.x === origin.x &&
        candidate.y === origin.y &&
        candidate.width === origin.width &&
        candidate.height === origin.height
      ) {
        return; // key does not affect this handle's dimension
      }
      const free = canPlace(candidate, item.constraints, grid, items, item.id);
      let changed = items.map((entry) => (entry.id === item.id ? { ...entry, geometry: candidate } : entry));
      if (free) {
        onLayoutChangeRef.current?.(changed);
        setAnnouncement(
          `${edge === "move" ? "Moved" : "Resized"} ${item.label ?? item.id} to column ${candidate.x + 1}, row ${
            candidate.y + 1
          }, ${candidate.width} by ${candidate.height}.`,
        );
        return;
      }
      // Occupied target: push down (never swap on keyboard resize/move here
      // for determinism); the item's own constraints still apply.
      const spansOk = canPlace(candidate, item.constraints, grid, []);
      if (displacementMode !== "hybrid" || !spansOk || !isGeometryValid(candidate, grid)) {
        setAnnouncement(`Invalid ${edge} change for ${item.label ?? item.id}; not applied.`);
        return;
      }
      const resolved = resolveDisplacement(candidate, item, grid, items, { allowSwap: false });
      if (resolved.kind === "blocked") {
        setAnnouncement(`Invalid ${edge} change for ${item.label ?? item.id}; not applied.`);
        return;
      }
      const changesById = new Map(resolved.changes.map((change) => [change.id, change.geometry]));
      changed = items.map((entry) => {
        const geometry = changesById.get(entry.id);
        return geometry ? { ...entry, geometry } : entry;
      });
      onLayoutChangeRef.current?.(changed);
      const displacedIds = resolved.changes.map((change) => change.id).filter((id) => id !== item.id);
      setAnnouncement(
        `${edge === "move" ? "Moved" : "Resized"} ${item.label ?? item.id} to column ${candidate.x + 1}, row ${
          candidate.y + 1
        }, ${candidate.width} by ${candidate.height}.${
          displacedIds.length > 0 ? ` Moved ${displacedIds.join(", ")} down to make room.` : ""
        }`,
      );
    },
    [canvasRef, displacementMode, grid, items],
  );

  const renderGeometryFor = React.useCallback(
    (item: IFlexibleLayoutItem<T>): IFlexibleLayoutGeometry =>
      gesture && gesture.itemId === item.id ? gesture.candidateGeometry : item.geometry,
    [gesture],
  );

  return { gesture, announcement, startDrag, startResize, onHandleKeyDown, renderGeometryFor };
};