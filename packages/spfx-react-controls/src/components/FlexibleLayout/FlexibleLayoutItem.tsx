import * as React from "react";
import { Button } from "@fluentui/react-components";
import { DragRegular } from "@fluentui/react-icons";
import { FlexibleLayoutResizeHandles } from "./FlexibleLayoutResizeHandles";
import { useFlexibleLayoutStyles } from "./useFlexibleLayoutStyles";
import type { IFlexibleLayoutItemProps } from "./IFlexibleLayoutItemProps";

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
  const label = item.label ?? item.id;
  const movable = item.constraints?.movable !== false;

  return (
    <div
      className={itemClassName}
      data-flexible-layout-item-id={item.id}
      role="group"
      aria-roledescription={editMode ? "Layout item" : undefined}
      aria-label={editMode ? `Layout item ${label}` : undefined}
      tabIndex={editMode ? 0 : undefined}
      onPointerDownCapture={editMode ? () => onSelect(item.id) : undefined}
      onKeyDown={
        editMode
          ? (event) => {
              // Keyboard selection seam: Enter/Space select the focused cell,
              // then Tab reaches its gesture handles. Keys pressed inside the
              // content, including its portals, belong to the content.
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                onSelect(item.id);
              }
            }
          : undefined
      }
    >
      {editMode && selected && movable && (
        <span className={`${styles.handleSlot} ${styles.handleSlotDrag}`}>
          <Button
            appearance="subtle"
            size="small"
            aria-label={`Move ${label}`}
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