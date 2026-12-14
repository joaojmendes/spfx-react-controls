import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { mergeClasses, Tooltip, Button } from "@fluentui/react-components";
import {
  ReOrderDotsVertical20Regular,
  Edit20Regular,
  Delete20Regular,
} from "@fluentui/react-icons";
import * as React from "react";
import { TypographyControl } from "../TypographyControl";
import { AppIconBadge } from "./AppItem";
import { ISortableDialogRowProps } from "./ISortableDialogRowProps";
import { useAppsStrings } from "../../localization";

export const SortableDialogRow: React.FC<ISortableDialogRowProps> = ({
  item,
  onRemove,
  onEdit,
  styles,
}) => {
  const strings = useAppsStrings();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={mergeClasses(
        styles.dialogRow,
        isDragging ? styles.dialogRowDragging : undefined,
      )}
    >
      {/* drag handle */}
      <span
        className={styles.dragHandle}
        {...attributes}
        {...listeners}
        title={strings.dragToReorder}
      >
        <ReOrderDotsVertical20Regular />
      </span>

      <AppIconBadge
        item={item}
        badgeClassName={styles.dialogIconBadge}
        imageClassName={styles.tileIconImage}
        size="dialog"
      />

      <TypographyControl
        fontSize="s"
        fontWeight="semibold"
        className={styles.dialogRowTitle}
      >
        {item.title}
      </TypographyControl>

      <Tooltip
        content={`${strings.editItem} ${item.title}`}
        relationship="label"
      >
        <Button
          appearance="subtle"
          icon={<Edit20Regular />}
          aria-label={`${strings.editItem} ${item.title}`}
          onClick={() => onEdit(item.id)}
        />
      </Tooltip>
      <Tooltip
        content={`${strings.removeItem} ${item.title}`}
        relationship="label"
      >
        <Button
          appearance="subtle"
          icon={<Delete20Regular />}
          aria-label={`${strings.removeItem} ${item.title}`}
          onClick={() => onRemove(item.id)}
        />
      </Tooltip>
    </div>
  );
};
