import * as React from "react";
import type { IFlexibleLayoutProps } from "./IFlexibleLayoutProps";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import { FLEXIBLE_LAYOUT_PROJECTION_LADDER } from "./FlexibleLayout.constants";
import { projectLayout, resolveGrid } from "./geometry/gridGeometry";
import { useFlexibleLayoutGestures } from "./useFlexibleLayoutGestures";
import { useFlexibleLayoutMeasurement } from "./useFlexibleLayoutMeasurement";
import { useFlexibleLayoutStyles } from "./useFlexibleLayoutStyles";
import { FlexibleLayoutItem } from "./FlexibleLayoutItem";

/**
 * Generic controlled layout canvas (ADR-4). Read mode renders items through
 * CSS Grid explicit placements with a deterministic responsive projection
 * on narrow containers. Edit mode adds selection chrome and pointer/keyboard
 * move/resize gestures; a valid gesture emits exactly one committed
 * `onLayoutChange` and pointer moves never emit persisted updates. Dragging
 * shows a dashed drop-location ghost while the item element (and its
 * handles) stay at the canonical cell. Editing is disabled while the
 * container is projected to fewer columns (doc §6: MVP editing requires the
 * canonical grid).
 */
export const FlexibleLayout = <T,>({
  items,
  grid: gridInput,
  editMode,
  selectedItemId,
  onSelectionChange,
  onLayoutChange,
  displacementMode,
  renderItem,
  renderItemActions,
  className,
}: IFlexibleLayoutProps<T>): React.ReactElement => {
  const styles = useFlexibleLayoutStyles();
  const grid = React.useMemo(() => resolveGrid(gridInput), [gridInput]);
  const { containerRef, measurement } = useFlexibleLayoutMeasurement(
    grid,
    FLEXIBLE_LAYOUT_PROJECTION_LADDER,
  );

  // Read mode (or narrow container): deterministic responsive projection.
  const isProjected = measurement.projectedColumns < grid.columns;
  const projected = React.useMemo(
    () => (isProjected ? projectLayout(items, grid, measurement.projectedColumns) : undefined),
    [items, grid, measurement.projectedColumns, isProjected],
  );
  const projectedGeometryFor = React.useCallback(
    (item: IFlexibleLayoutItem<T>) => {
      if (!projected) return undefined;
      const found = projected.find((entry) => entry.item.id === item.id);
      return found?.geometry;
    },
    [projected],
  );

  const gestures = useFlexibleLayoutGestures<T>({
    items,
    grid,
    canvasRef: containerRef,
    onLayoutChange,
    displacementMode,
  });

  /**
   * Pixel offsets of the drop ghost inside the dragged item's cell:
   * candidate minus canonical, in grid cells, converted with the measured
   * track size + gap (matches the CSS Grid metrics of the canvas).
   */
  const ghostFor = (item: IFlexibleLayoutItem<T>) => {
    const gesture = gestures.gesture;
    if (!gesture || gesture.itemId !== item.id) return undefined;
    const canvasWidth = containerRef.current?.getBoundingClientRect().width ?? 0;
    const trackWidth =
      canvasWidth > 0 ? (canvasWidth - grid.columnGap * (grid.columns - 1)) / grid.columns : 0;
    const pitchX = trackWidth + grid.columnGap;
    const pitchY = grid.rowHeight + grid.rowGap;
    const dx = gesture.candidateGeometry.x - item.geometry.x;
    const dy = gesture.candidateGeometry.y - item.geometry.y;
    return {
      left: dx * pitchX,
      top: dy * pitchY,
      width: gesture.candidateGeometry.width * pitchX - grid.columnGap,
      height: gesture.candidateGeometry.height * pitchY - grid.rowGap,
      invalid: !gesture.valid,
    };
  };

  const geometryFor = (item: IFlexibleLayoutItem<T>) => {
    const gesture = gestures.gesture;
    if (!gesture) {
      return { geometry: projectedGeometryFor(item) ?? item.geometry };
    }
    // While a resize gesture displaces occupants, the resized element
    // renders at its candidate span (handles follow the growing edge) and
    // occupants preview their landing spot. Move gestures keep the dragged
    // element at its canonical cell (the ghost shows the drop location).
    if (gesture.itemId === item.id) {
      if (gesture.kind === "resize" && gesture.displacement) {
        return { geometry: gesture.candidateGeometry };
      }
      return { geometry: item.geometry };
    }
    const displaced = gesture.displacement?.changes.find((change) => change.id === item.id);
    if (displaced) {
      return { geometry: displaced.geometry, preview: gesture.valid ? ("valid" as const) : undefined };
    }
    return { geometry: projectedGeometryFor(item) ?? item.geometry };
  };

  const canvasColumns = isProjected ? measurement.projectedColumns : grid.columns;

  return (
    <div
      ref={containerRef}
      data-flexible-layout-canvas=""
      data-flexible-layout-editing={editMode && !isProjected ? "" : undefined}
      className={[
        styles.canvas({
          columns: canvasColumns,
          rowHeight: grid.rowHeight,
          rowGap: grid.rowGap,
          columnGap: grid.columnGap,
        }),
        // Suppress native text selection while a drag/resize is in flight.
        gestures.gesture ? styles.dragging : undefined,
        styles.reducedMotion,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item) => {
        const { geometry } = geometryFor(item);
        const selected = editMode && !isProjected && selectedItemId === item.id;
        let itemClassName = styles.item(geometry);
        if (selected) itemClassName = `${itemClassName} ${styles.itemSelected}`;
        return (
          <FlexibleLayoutItem
            key={item.id}
            item={item}
            itemClassName={itemClassName}
            ghost={ghostFor(item)}
            editMode={editMode && !isProjected}
            selected={selected}
            onSelect={(id) => onSelectionChange?.(id)}
            onStartDrag={gestures.startDrag}
            onStartResize={gestures.startResize}
            onHandleKeyDown={gestures.onHandleKeyDown}
            renderItem={renderItem}
            renderItemActions={renderItemActions}
          />
        );
      })}
      {editMode && (
        <div aria-live="polite" role="status" className={styles.liveRegion}>
          {gestures.announcement}
        </div>
      )}
    </div>
  );
};