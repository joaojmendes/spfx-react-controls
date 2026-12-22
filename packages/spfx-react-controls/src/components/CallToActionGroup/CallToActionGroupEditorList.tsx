import * as React from "react";
import { Button, Card } from "@fluentui/react-components";
import { CopyRegular, DeleteRegular, EditRegular } from "@fluentui/react-icons";
import type { ICallToActionGroupEditorListProps } from "./ICallToActionGroupEditorListProps";
import { reorderCallToActionItemsById } from "./CallToActionGroupEditorOperations";
import { CallToActionGroupItemsDragContext } from "./CallToActionGroupItemsDragContext";
import { CallToActionGroupSortableRow } from "./CallToActionGroupSortableRow";
import { useCallToActionGroupStyles } from "./useCallToActionGroupStyles";
import { TypographyControl } from "../TypographyControl";

/**
 * Editable item list chrome for CallToActionGroup: drag reorder (pointer +
 * keyboard) plus per-item duplicate/edit/remove actions. Only rendered in
 * edit mode, never in view-only rendering.
 */
export const CallToActionGroupEditorList = React.memo(
  function CallToActionGroupEditorList(
    props: ICallToActionGroupEditorListProps,
  ): React.ReactElement {
    const {
      items,
      editingIndex,
      formOpen,
      dragLabel,
      duplicateLabel,
      editLabel,
      removeLabel,
      onReorder,
      onDuplicate,
      onEdit,
      onRemove,
    } = props;
    const styles = useCallToActionGroupStyles();

    const itemIds = React.useMemo(() => items.map((item) => item.id), [items]);

    const handleReorder = React.useCallback(
      (activeId: string, overId: string) => {
        onReorder(reorderCallToActionItemsById(items, activeId, overId));
      },
      [items, onReorder],
    );

    return (
      <div className={styles.editorList} role="list">
        <CallToActionGroupItemsDragContext
          itemIds={itemIds}
          onReorder={handleReorder}
        >
          {items.map((item, index) => (
            <Card key={item.id} role="presentation">
              <CallToActionGroupSortableRow
                rowId={item.id}
                dragDisabled={formOpen}
                dragLabel={dragLabel(item.label)}
                styles={styles}
              >
                <TypographyControl fontSize="m" truncate>
                  {item.label}
                </TypographyControl>
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<CopyRegular aria-hidden={true} />}
                  aria-label={duplicateLabel(item.label)}
                  disabled={formOpen && editingIndex !== index}
                  onClick={() => onDuplicate(index)}
                />
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<EditRegular aria-hidden={true} />}
                  aria-label={editLabel(item.label)}
                  disabled={formOpen && editingIndex !== index}
                  onClick={() => onEdit(index)}
                />
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<DeleteRegular aria-hidden={true} />}
                  aria-label={removeLabel(item.label)}
                  disabled={formOpen && editingIndex !== index}
                  onClick={() => onRemove(index)}
                />
              </CallToActionGroupSortableRow>
            </Card>
          ))}
        </CallToActionGroupItemsDragContext>
      </div>
    );
  },
);
