import * as React from "react";
import { Button, Card } from "@fluentui/react-components";
import { CopyRegular, DeleteRegular, EditRegular } from "@fluentui/react-icons";
import type { ICallToActionGroupEditorListProps } from "./ICallToActionGroupEditorListProps";
import { reorderCallToActionItemsById } from "./CallToActionGroupEditorOperations";
import { CallToActionGroupItemsDragContext } from "./CallToActionGroupItemsDragContext";
import { CallToActionGroupSortableRow } from "./CallToActionGroupSortableRow";
import { useCallToActionGroupStyles } from "./useCallToActionGroupStyles";
import { TypographyControl } from "../TypographyControl";
import { Stack } from "../Stack";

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
            <Card key={item.id} role="presentation" className={styles.editorCard}>
              <CallToActionGroupSortableRow
                rowId={item.id}
                dragDisabled={formOpen}
                dragLabel={dragLabel(item.label)}
                styles={styles}
              >
                {/* The row is a flex container, so the outer Stack must claim
                    the full width for space-between to push the action
                    buttons to the trailing edge. */}
                <Stack
                  direction="horizontal"
                  justifyContent="space-between"
                  alignItems="center"
                  width="100%"
                  gap="xs"
                >
                  {/* flex:1 + minWidth:0 let truncate ellipsize instead of
                      growing the label and shoving the buttons off-row. */}
                  <TypographyControl
                    fontSize="m"
                    truncate
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    {item.label}
                  </TypographyControl>
                  <Stack
                    direction="horizontal"
                    justifyContent="flex-end"
                    alignItems="center"
                    gap="xs"
                  >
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
                  </Stack>
                </Stack>
              </CallToActionGroupSortableRow>
            </Card>
          ))}
        </CallToActionGroupItemsDragContext>
      </div>
    );
  },
);
