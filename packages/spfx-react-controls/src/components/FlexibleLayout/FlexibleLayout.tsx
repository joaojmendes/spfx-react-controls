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
 * `onLayoutChange` and pointer moves never emit persisted updates. Editing
 * is disabled while the container is projected to fewer columns (doc §6:
 * MVP editing requires the canonical grid).
 */
export const FlexibleLayout = <T,>({
  items,
  grid: gridInput,
  editMode,
  selectedItemId,
  onSelectionChange,
  onLayoutChange,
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
  });

  const geometryFor = (item: IFlexibleLayoutItem<T>): { geometry: typeof item.geometry; preview: "valid" | "invalid" | undefined } => {
    const gesture = gestures.gesture;
    if (gesture && gesture.itemId === item.id) {
      return { geometry: gesture.candidateGeometry, preview: gesture.valid ? "valid" : "invalid" };
    }
    return { geometry: projectedGeometryFor(item) ?? item.geometry, preview: undefined };
  };

  const canvasColumns = isProjected ? measurement.projectedColumns : grid.columns;

  return (
    <div
      ref={containerRef}
      data-flexible-layout-canvas=""
      data-flexible-layout-editing={editMode && !isProjected ? "" : undefined}
      className={
        className
          ? `${styles.canvas({ columns: canvasColumns, rowHeight: grid.rowHeight, gap: grid.gap })} ${className}`
          : styles.canvas({ columns: canvasColumns, rowHeight: grid.rowHeight, gap: grid.gap })
      }
    >
      {items.map((item) => {
        const { geometry, preview } = geometryFor(item);
        const selected = editMode && !isProjected && selectedItemId === item.id;
        let itemClassName = styles.item(geometry);
        if (selected) itemClassName = `${itemClassName} ${styles.itemSelected}`;
        if (preview === "valid") itemClassName = `${itemClassName} ${styles.itemPreview}`;
        if (preview === "invalid") itemClassName = `${itemClassName} ${styles.itemPreviewInvalid}`;
        return (
          <FlexibleLayoutItem
            key={item.id}
            item={item}
            itemClassName={itemClassName}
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