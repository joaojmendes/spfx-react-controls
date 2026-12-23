import * as React from "react";
import { Button } from "@fluentui/react-components";
import { ResizeRegular } from "@fluentui/react-icons";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import type { IFlexibleLayoutResizeEdge } from "./IFlexibleLayoutResizeEdge";
import { useFlexibleLayoutStyles } from "./useFlexibleLayoutStyles";

export interface IFlexibleLayoutResizeHandlesProps<T> {
  item: IFlexibleLayoutItem<T>;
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
}

interface IResizeHandleDescriptor {
  edge: IFlexibleLayoutResizeEdge;
  label: string;
  title: string;
  slot: string;
}

/**
 * MVP resize handles (doc §6): right edge, bottom edge and bottom-right
 * corner. Each handle is a focusable Fluent Button wrapped in an absolutely
 * positioned slot (the wrapper owns positioning). Handles support both
 * pointer drags and arrow-key resizing through the shared gesture hook.
 */
export const FlexibleLayoutResizeHandles = <T,>({
  item,
  onStartResize,
  onHandleKeyDown,
}: IFlexibleLayoutResizeHandlesProps<T>): React.ReactElement | null => {
  const styles = useFlexibleLayoutStyles();
  if (item.constraints?.resizable === false) return null;
  const handles: IResizeHandleDescriptor[] = [
    {
      edge: "right",
      label: `Resize ${item.id} from the right edge`,
      title: "Drag to change width, or use arrow keys",
      slot: styles.handleSlotRight,
    },
    {
      edge: "bottom",
      label: `Resize ${item.id} from the bottom edge`,
      title: "Drag to change height, or use arrow keys",
      slot: styles.handleSlotBottom,
    },
    {
      edge: "both",
      label: `Resize ${item.id}`,
      title: "Drag to change width and height, or use arrow keys",
      slot: styles.handleSlotBottomRight,
    },
  ];
  return (
    <>
      {handles.map(({ edge, label, title, slot }) => (
        <span key={edge} className={`${styles.handleSlot} ${slot}`}>
          <Button
            appearance="subtle"
            size="small"
            aria-label={label}
            title={title}
            icon={<ResizeRegular aria-hidden={true} />}
            className={styles.resizeHandleButton}
            onPointerDown={(event) => onStartResize(event, item, edge)}
            onKeyDown={(event) => onHandleKeyDown(event, item, edge)}
          />
        </span>
      ))}
    </>
  );
};