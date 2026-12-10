import * as React from "react";
import {
  KeyboardCode,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type { IPackedSensorControl } from "./PackedDashboardSensor";
import type { IDashboardCard } from "./IDashboardCard";
import type { IPlacedCard } from "./dashboardPacking";
import type { IDashboardGridStyle } from "./useDashboardStyles";

interface IPackedDrag {
  placements: IPlacedCard[];
  gridStyle: IDashboardGridStyle;
  gridRect: DOMRect;
  targetRects: DOMRect[];
  activeId: string;
  activatorEvent: Event;
  targetId: string | null;
  keyboard: boolean;
}

interface IPackedDashboardDrag {
  isDragging: boolean;
  sensorControl: React.MutableRefObject<IPackedSensorControl | null>;
  previewOrder: IDashboardCard[] | undefined;
  collisionDetection: CollisionDetection;
  coordinateGetter: KeyboardCoordinateGetter;
  start: (event: DragStartEvent) => void;
  over: (event: DragOverEvent) => void;
  drop: (event: DragEndEvent) => IDashboardCard[] | undefined;
  cancel: () => void;
  abort: () => void;
}

const targetIndexAt = (rects: DOMRect[], x: number, y: number): number =>
  rects.findIndex(({ left, top, right, bottom }) =>
    x >= left && x < right && y >= top && y < bottom,
  );

export const usePackedDashboardDrag = (
  gridRef: React.RefObject<HTMLDivElement>,
  gridStyle: IDashboardGridStyle,
  placements: IPlacedCard[] | undefined,
  visualCards: IDashboardCard[],
): IPackedDashboardDrag => {
  const [session, setSession] = React.useState<IPackedDrag | null>(null);
  const lift = React.useRef<IPackedDrag | null>(null);
  const keyboardTargetIndex = React.useRef<number | null>(null);
  const focusHandle = React.useRef<HTMLElement | null>(null);
  const sensorControl = React.useRef<IPackedSensorControl | null>(null);
  const drag = session && session.placements === placements && session.gridStyle === gridStyle
    ? session
    : null;

  const cancel = React.useCallback((): void => {
    lift.current = null;
    keyboardTargetIndex.current = null;
    setSession(null);
  }, []);

  const abort = React.useCallback((): void => {
    if (!sensorControl.current) return;
    cancel();
    sensorControl.current.cancel();
  }, [cancel]);

  React.useLayoutEffect(() => () => sensorControl.current?.dispose(), []);
  React.useLayoutEffect(() => {
    if (session && !drag) abort();
  }, [abort, drag, session]);

  const previewOrder = React.useMemo(() => {
    if (!drag?.targetId || drag.targetId === drag.activeId) return undefined;
    const from = visualCards.findIndex(({ id }) => id === drag.activeId);
    const to = visualCards.findIndex(({ id }) => id === drag.targetId);
    return from >= 0 && to >= 0 ? arrayMove(visualCards, from, to) : undefined;
  }, [drag, visualCards]);

  const start = (event: DragStartEvent): void => {
    const grid = gridRef.current;
    const activeId = event.active.id;
    if (!grid || !placements || typeof activeId !== "string" ||
        grid.children.length !== placements.length) return;
    const activeIndex = placements.findIndex(({ id }) => id === activeId);
    if (activeIndex < 0) return;

    const keyboard = event.activatorEvent.type === "keydown";
    const handle = event.activatorEvent.target;
    focusHandle.current = keyboard && handle instanceof HTMLElement ? handle : null;
    keyboardTargetIndex.current = keyboard ? activeIndex : null;
    const snapshot = {
      placements,
      gridStyle,
      gridRect: grid.getBoundingClientRect(),
      targetRects: Array.from(grid.children, (node) => node.getBoundingClientRect()),
      activeId,
      activatorEvent: event.activatorEvent,
      targetId: activeId,
      keyboard,
    };
    lift.current = snapshot;
    setSession(snapshot);
  };

  const collisionDetection: CollisionDetection = ({ pointerCoordinates }) => {
    if (!drag) return [];
    if (drag.keyboard) {
      // The active card can move again when the grid previews a drop. Keyboard
      // collision follows the selected slot even if dnd-kit remeasures the card.
      const index = keyboardTargetIndex.current;
      const target = index === null ? undefined : drag.placements[index];
      return target ? [{ id: target.id }] : [];
    }

    // Measure targets at lift. Measuring the moving preview instead can keep
    // switching targets under a stationary pointer.
    const gridRect = gridRef.current?.getBoundingClientRect();
    if (!gridRect || !pointerCoordinates) return [];
    const x = pointerCoordinates.x - gridRect.left + drag.gridRect.left;
    const y = pointerCoordinates.y - gridRect.top + drag.gridRect.top;
    const index = targetIndexAt(drag.targetRects, x, y);
    return index < 0 ? [] : [{ id: drag.placements[index].id }];
  };

  const over = (event: DragOverEvent): void => {
    if (lift.current?.activatorEvent !== event.activatorEvent) return;
    const targetId = typeof event.over?.id === "string" ? event.over.id : null;
    setSession((current) => current?.activatorEvent === event.activatorEvent && current.targetId !== targetId
      ? { ...current, targetId }
      : current);
  };

  const coordinateGetter: KeyboardCoordinateGetter = (event, { active }) => {
    const previous = event.code === KeyboardCode.Left || event.code === KeyboardCode.Up;
    const next = event.code === KeyboardCode.Right || event.code === KeyboardCode.Down;
    if (!next && !previous) return;
    event.preventDefault();
    const snapshot = lift.current;
    const index = keyboardTargetIndex.current;
    if (!snapshot?.keyboard || snapshot.activeId !== active || index === null) return;
    const nextIndex = index + (previous ? -1 : 1);
    const target = snapshot.targetRects[nextIndex];
    if (!target) return;
    keyboardTargetIndex.current = nextIndex;
    return { x: target.left + target.width / 2, y: target.top + target.height / 2 };
  };

  // Moving a keyed node can blur it, including on the render that clears a preview.
  React.useLayoutEffect(() => {
    const handle = focusHandle.current;
    if (!session) focusHandle.current = null;
    if (!handle?.isConnected) return;
    if (handle.ownerDocument.activeElement !== handle) handle.focus({ preventScroll: true });
    handle.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [session]);

  const drop = (event: DragEndEvent): IDashboardCard[] | undefined => {
    const isCurrentGesture = lift.current?.activatorEvent === event.activatorEvent;
    cancel();
    if (isCurrentGesture && drag && previewOrder &&
        event.active.id === drag.activeId && event.over?.id === drag.targetId) {
      return previewOrder;
    }
    return undefined;
  };

  return {
    isDragging: session !== null, sensorControl, previewOrder, collisionDetection,
    coordinateGetter, start, over, drop, cancel, abort,
  };
};
