import * as React from "react";
import { Button, TableCell, TableRow } from "@fluentui/react-components";
import { ReOrderDotsVertical20Regular } from "@fluentui/react-icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { IFieldCollectionDataStyles } from "./useFieldCollectionDataStyles";

interface IFieldCollectionDataSortableRowProps {
  rowId: string;
  showDragHandle: boolean;
  dragDisabled: boolean;
  dragLabel: string;
  styles: IFieldCollectionDataStyles;
  children: React.ReactNode;
}

export function FieldCollectionDataSortableRow({
  rowId,
  showDragHandle,
  dragDisabled,
  dragLabel,
  styles,
  children,
}: IFieldCollectionDataSortableRowProps): React.ReactElement {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowId, disabled: dragDisabled });

  return (
    <TableRow
      ref={setNodeRef}
      className={isDragging ? styles.draggingRow : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {showDragHandle ? (
        <TableCell className={styles.actionCell}>
          <Button
            ref={setActivatorNodeRef}
            appearance="subtle"
            icon={<ReOrderDotsVertical20Regular />}
            aria-label={dragLabel}
            disabled={dragDisabled}
            className={styles.dragHandle}
            {...attributes}
            {...listeners}
          />
        </TableCell>
      ) : null}
      {children}
    </TableRow>
  );
}
