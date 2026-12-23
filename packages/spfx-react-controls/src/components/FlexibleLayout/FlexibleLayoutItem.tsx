import * as React from "react";
import { Button } from "@fluentui/react-components";
import { DragRegular } from "@fluentui/react-icons";
import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import { FlexibleLayoutResizeHandles } from "./FlexibleLayoutResizeHandles";
import { useFlexibleLayoutStyles } from "./useFlexibleLayoutStyles";

export interface IFlexibleLayoutItemProps<T> {
  item: IFlexibleLayoutItem<T>;
  /**
   * Precomposed class names for the grid cell (placement + selection +
   * gesture preview). Owned by the canvas because it combines canonical,
   * projected and candidate geometry.
   */
  itemClassName: string;
  /**
   * Drop-location ghost while dragging: the element stays at its canonical
   * cell (handles remain under the pointer) and this dashed outline shows
   * where the drop lands. The canvas computes the pixel offsets from the
   * canonical-to-candidate delta and the grid metrics.
   */
  ghost?: { left: number; top: number; width: number; height: number; invalid: boolean };
  editMode: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
  onStartDrag: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
  ) => void;
  onStartResize: (
    event: React.PointerEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge,
  ) => void;
  onHandleKeyDown: (
    event: React.KeyboardEvent<HTMLElement>,
    item: IFlexibleLayoutItem<T>,
    edge: IFlexibleLayoutResizeEdge | "move",
  ) => void;
  renderItem: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
  renderItemActions?: (item: IFlexibleLayoutItem<T>) => React.ReactNode;
}

/**
 * One canvas item: grid placement, content slot and — only in edit mode —
 * selection chrome (drag handle, resize handles, action slot). Gestures
 * never capture inner content interactions (doc §6/§7); dragging starts
 * exclusively from the handle, and handles double as keyboard controls.
 */
export const FlexibleLayoutItem = <T,>({
  item,
  itemClassName,
  ghost,
  editMode,
  selected,
  onSelect,
  onStartDrag,
  onStartResize,
  onHandleKeyDown,
  renderItem,
  renderItemActions,
}: IFlexibleLayoutItemProps<T>): React.ReactElement => {
  const styles = useFlexibleLayoutStyles();
  const movable = item.constraints?.movable !== false;

  return (
    <div
      className={itemClassName}
      data-flexible-layout-item-id={item.id}
      role="group"
      aria-roledescription={editMode ? "Layout item" : undefined}
      aria-label={editMode ? `Layout item ${item.id}` : undefined}
      tabIndex={editMode ? 0 : undefined}
      onPointerDownCapture={editMode ? () => onSelect(item.id) : undefined}
    >
      {editMode && selected && movable && (
        <span className={`${styles.handleSlot} ${styles.handleSlotDrag}`}>
          <Button
            appearance="subtle"
            size="small"
            aria-label={`Move ${item.id}`}
            title="Move: drag, or use arrow keys"
            icon={<DragRegular aria-hidden={true} />}
            className={styles.dragHandleButton}
            onPointerDown={(event) => onStartDrag(event, item)}
            onKeyDown={(event) => onHandleKeyDown(event, item, "move")}
          />
        </span>
      )}
      {editMode && selected && (
        <FlexibleLayoutResizeHandles
          item={item}
          onStartResize={onStartResize}
          onHandleKeyDown={onHandleKeyDown}
        />
      )}
      <div className={styles.content}>{renderItem(item)}</div>
      {ghost && (
        <span
          aria-hidden={true}
          data-flexible-layout-preview=""
          className={`${styles.previewGhost} ${
            ghost.invalid ? styles.previewGhostInvalid : styles.previewGhostValid
          }`}
          style={{
            left: ghost.left,
            top: ghost.top,
            width: ghost.width,
            height: ghost.height,
          }}
        />
      )}
      {editMode && selected && renderItemActions && (
        <div className={styles.actions}>{renderItemActions(item)}</div>
      )}
    </div>
  );
};