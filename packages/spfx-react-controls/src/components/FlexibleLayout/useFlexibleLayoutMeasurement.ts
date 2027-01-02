import * as React from "react";
import { FLEXIBLE_LAYOUT_DEFAULT_COLUMNS, FLEXIBLE_LAYOUT_DEFAULT_GAP } from "./FlexibleLayout.constants";
import type { IFlexibleLayoutResolvedGrid } from "./IFlexibleLayoutResolvedGrid";

export interface IFlexibleLayoutMeasurement {
  /** Measured container width in CSS pixels (0 before first measure). */
  containerWidth: number;
  /** Canonical grid columns projected for the measured width (ADR-3). */
  projectedColumns: number;
}

/**
 * Measures the rendered canvas container with a ResizeObserver (ADR-1:
 * never the viewport). Projects the canonical grid columns through the
 * responsive ladder so read mode can stack items on narrow containers.
 */
export const useFlexibleLayoutMeasurement = (
  grid: IFlexibleLayoutResolvedGrid,
  projectionLadder: readonly number[],
): {
  containerRef: React.RefObject<HTMLDivElement>;
  measurement: IFlexibleLayoutMeasurement;
} => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(0);

  React.useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(element);
    setContainerWidth(element.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  const measurement = React.useMemo<IFlexibleLayoutMeasurement>(() => {
    // First ladder rung whose cell stays usable (>= 24px) at the measured
    // width; falls back to the narrowest rung. Canonical columns come first.
    // Flush layouts stack at the same width as the default gap, because a
    // smaller gap does not make a phone wide enough for more columns.
    const columnGap = Math.max(grid.columnGap, FLEXIBLE_LAYOUT_DEFAULT_GAP);
    // For the same reason a grid finer than the default, which only makes the
    // steps smaller, needs no more width than the default.
    const fit = (gridColumns: number): boolean => {
      const columns = Math.min(gridColumns, FLEXIBLE_LAYOUT_DEFAULT_COLUMNS);
      const cell = (containerWidth - columnGap * (columns - 1)) / columns;
      return cell >= 24;
    };
    const rungs = [grid.columns, ...projectionLadder.filter((columns) => columns < grid.columns)];
    const projectedColumns =
      rungs.find((columns) => containerWidth === 0 || fit(columns)) ?? rungs[rungs.length - 1];
    return { containerWidth, projectedColumns };
  }, [containerWidth, grid.columns, grid.columnGap, projectionLadder]);

  return { containerRef, measurement };
};