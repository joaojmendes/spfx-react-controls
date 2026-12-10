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
import type { IDashboardCard } from "./IDashboardCard";
import type { IPlacedCard } from "./dashboardPacking";
import type { IDashboardGridStyle } from "./useDashboardStyles";

interface IPackedDrag {
  placements: IPlacedCard[];
  gridStyle: IDashboardGridStyle;
  gridRect: DOMRect;
  targetRects: DOMRect[];
  activeId: string;
  targetId: string | null;
  keyboard: boolean;
  focusHandle?: HTMLElement;
}

interface IPackedDashboardDrag {
  isDragging: boolean;
  previewOrder: IDashboardCard[] | undefined;
  collisionDetection: CollisionDetection;
  coordinateGetter: KeyboardCoordinateGetter;
  start: (event: DragStartEvent) => void;
  over: (event: DragOverEvent) => void;
  drop: (event: DragEndEvent) => IDashboardCard[] | undefined;
  cancel: () => void;
}

export const usePackedDashboardDrag = (
  gridRef: React.RefObject<HTMLDivElement>,
  gridStyle: IDashboardGridStyle,
  placements: IPlacedCard[] | undefined,
  visualCards: IDashboardCard[],
): IPackedDashboardDrag => {
  const [session, setSession] = React.useState<IPackedDrag | null>(null);
  const drag = session && session.placements === placements && session.gridStyle === gridStyle
    ? session
    : null;

  const previewOrder = React.useMemo(() => {
    if (!drag?.targetId || drag.targetId === drag.activeId) return undefined;
    const from = visualCards.findIndex(({ id }) => id === drag.activeId);
    const to = visualCards.findIndex(({ id }) => id === drag.targetId);
    return from >= 0 && to >= 0 ? arrayMove(visualCards, from, to) : undefined;
  }, [drag, visualCards]);

  const start = (event: DragStartEvent): void => {
    const grid = gridRef.current;
    const activeId = event.active.id;
    if (!grid || !placements?.some(({ id }) => id === activeId) ||
        typeof activeId !== "string" || grid.children.length !== placements.length) return;

    const keyboard = event.activatorEvent.type === "keydown";
    const target = event.activatorEvent.target;
    setSession({
      placements,
      gridStyle,
      gridRect: grid.getBoundingClientRect(),
      targetRects: Array.from(grid.children, (node) => node.getBoundingClientRect()),
      activeId,
      targetId: activeId,
      keyboard,
      focusHandle: keyboard && target instanceof HTMLElement ? target : undefined,
    });
  };

  const collisionDetection: CollisionDetection = ({ pointerCoordinates }) => {
    const gridRect = gridRef.current?.getBoundingClientRect();
    if (!drag || !gridRect) return [];
    if (drag.keyboard) return drag.targetId ? [{ id: drag.targetId }] : [];
    if (!pointerCoordinates) return [];

    // Measure targets at lift. Measuring the moving preview instead can keep
    // switching targets under a stationary pointer.
    const x = pointerCoordinates.x - gridRect.left + drag.gridRect.left;
    const y = pointerCoordinates.y - gridRect.top + drag.gridRect.top;
    const index = drag.targetRects.findIndex(
      ({ left, top, right, bottom }) => x >= left && x < right && y >= top && y < bottom,
    );
    return index < 0 ? [] : [{ id: drag.placements[index].id }];
  };

  const over = (event: DragOverEvent): void => {
    const targetId = typeof event.over?.id === "string" ? event.over.id : null;
    setSession((current) => current && !current.keyboard && current.targetId !== targetId
      ? { ...current, targetId }
      : current);
  };

  const coordinateGetter: KeyboardCoordinateGetter = (event) => {
    const previous = event.code === KeyboardCode.Left || event.code === KeyboardCode.Up;
    const next = event.code === KeyboardCode.Right || event.code === KeyboardCode.Down;
    if (!next && !previous) return;
    event.preventDefault();
    setSession((current) => {
      if (!current?.keyboard) return current;
      const index = current.placements.findIndex(({ id }) => id === current.targetId);
      const target = current.placements[index + (previous ? -1 : 1)];
      return target ? { ...current, targetId: target.id } : current;
    });
  };

  // Keyed card nodes survive the reorder. Moving a focused node in the DOM
  // can still blur it, so restore the handle before the next keystroke.
  const focusHandle = session?.focusHandle;
  React.useLayoutEffect(() => {
    if (!focusHandle?.isConnected) return;
    if (focusHandle.ownerDocument.activeElement !== focusHandle) {
      focusHandle.focus({ preventScroll: true });
    }
    focusHandle.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [focusHandle, previewOrder]);

  const cancel = (): void => setSession(null);
  const drop = (event: DragEndEvent): IDashboardCard[] | undefined => {
    cancel();
    if (drag && previewOrder && event.active.id === drag.activeId && event.over?.id === drag.targetId) {
      return previewOrder;
    }
    return undefined;
  };

  return { isDragging: session !== null, previewOrder, collisionDetection, coordinateGetter, start, over, drop, cancel };
};
