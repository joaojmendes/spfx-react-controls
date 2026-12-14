import * as React from "react";
import { Button, tokens } from "@fluentui/react-components";
import { ArrowLeft20Regular, Add20Regular } from "@fluentui/react-icons";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { arrayMove } from "@dnd-kit/sortable";

import { RenderDialog } from "../RenderDialog";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { IAppItem } from "./IAppsProps";
import { useAppsStyles } from "./useAppsStyles";
import { AppEditForm } from "./AppEditForm";
import { SortableDialogRow } from "./SortableDialogRow";
import { SystemDialogRow } from "./SystemDialogRow";
import { IAppsSettingsDialogProps } from "./IAppsSettingsDialogProps";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useAppsStrings } from "../../localization";
import { RenderHeader } from "../RenderHeader";

// ---------------------------------------------------------------------------
// Main settings dialog
// ---------------------------------------------------------------------------

enum DialogView {
  List = "list",
  Edit = "edit",
}

export const AppsSettingsDialog: React.FC<IAppsSettingsDialogProps> = ({
  isOpen,
  userItems,
  fixedItems,
  onDismiss,
  onItemAdd,
  onItemEdit,
  onItemDelete,
  onItemsReorder,
}) => {
  const styles = useAppsStyles();
  const strings = useAppsStrings();
  const [localItems, setLocalItems] = React.useState<IAppItem[]>(userItems);
  const [view, setView] = React.useState<DialogView>(DialogView.List);
  const [editDraft, setEditDraft] = React.useState<IAppItem | null>(null);
  const [isNewItem, setIsNewItem] = React.useState(false);

  // Sync local items when the dialog re-opens
  React.useEffect(() => {
    if (isOpen) {
      setLocalItems(userItems);
      setView(DialogView.List);
      setEditDraft(null);
    }
  }, [isOpen, userItems]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setLocalItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.id === active.id);
        const newIndex = prev.findIndex((i) => i.id === over.id);
        const reordered = arrayMove(prev, oldIndex, newIndex);
        onItemsReorder?.(reordered);
        return reordered;
      });
    }
  };

  const handleRemove = (id: string) => {
    setLocalItems((prev) => prev.filter((i) => i.id !== id));
    onItemDelete?.(id);
  };

  const handleEditItem = (id: string) => {
    const item = localItems.find((i) => i.id === id);
    if (!item) return;
    setEditDraft({ ...item });
    setIsNewItem(false);
    setView(DialogView.Edit);
  };

  const handleAddNew = () => {
    setEditDraft({
      id: `app-${Date.now()}`,
      title: "",
      linkUrl: "",
      description: "",
      openInNewTab: true,
    });
    setIsNewItem(true);
    setView(DialogView.Edit);
  };

  const handleSaveEdit = (item: IAppItem) => {
    if (isNewItem) {
      setLocalItems((prev) => [...prev, item]);
      onItemAdd?.(item);
    } else {
      setLocalItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      onItemEdit?.(item);
    }
    setView(DialogView.List);
    setEditDraft(null);
  };

  const handleCancelEdit = () => {
    setView(DialogView.List);
    setEditDraft(null);
  };

  const hasUserItems = localItems.length > 0;
  const hasFixedItems = fixedItems.length > 0;

  const listActions = (
    <Stack direction="horizontal" gap="s" paddingTop="l">
      <Button appearance="primary" onClick={onDismiss}>
        {strings.close}
      </Button>
    </Stack>
  );

  const dialogTitle =
    view === DialogView.List ? (
      <RenderHeader
        title={strings.manageAppsTitle}
        description={strings.manageAppsDescription}
        icon={
          <Icon
            icon="mdi:apps"
            fontSize={48}
            color={tokens.colorBrandBackground}
          />
        }
        onDismiss={() => onDismiss?.()}
      />
    ) : (
      <Stack
        direction="horizontal"
        gap="s"
        alignItems="center"
        paddingBottom="m"
      >
        <Button
          appearance="subtle"
          icon={<ArrowLeft20Regular />}
          onClick={handleCancelEdit}
          aria-label={strings.back}
        />
        <TypographyControl fontSize="l" fontWeight="semibold">
          {isNewItem ? strings.addApp : strings.editApp}
        </TypographyControl>
      </Stack>
    );

  return (
    <RenderDialog
      isOpen={isOpen}
      dialogTitle={dialogTitle}
      dialogActions={view === DialogView.List ? listActions : undefined}
      onDismiss={view === DialogView.List ? onDismiss : handleCancelEdit}
      minWidth={420}
      maxWidth={560}
      className={styles.dialog}
    >
      {view === DialogView.Edit && editDraft ? (
        <AppEditForm
          draft={editDraft}
          onSave={handleSaveEdit}
          onCancel={handleCancelEdit}
        />
      ) : (
        <Stack direction="vertical" gap="l" padding="m">
          {hasFixedItems && (
            <Stack direction="vertical" gap="xs">
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.permanentApps}
              </TypographyControl>
              <Stack direction="vertical" gap="xs">
                {fixedItems.map((item) => (
                  <SystemDialogRow key={item.id} item={item} styles={styles} />
                ))}
              </Stack>
            </Stack>
          )}

          <Stack direction="vertical" gap="xs">
            <Stack
              direction="horizontal"
              justifyContent="space-between"
              alignItems="center"
            >
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.yourApps}
              </TypographyControl>
              <Button
                appearance="subtle"
                size="medium"
                icon={<Add20Regular />}
                onClick={handleAddNew}
              >
                {strings.addApp}
              </Button>
            </Stack>

            {hasUserItems ? (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={localItems.map((i) => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className={styles.dialogList}>
                    {localItems.map((item) => (
                      <SortableDialogRow
                        key={item.id}
                        item={item}
                        onRemove={handleRemove}
                        onEdit={handleEditItem}
                        styles={styles}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ) : (
              <Stack
                direction="vertical"
                gap="s"
                alignItems="center"
                justifyContent="center"
                paddingTop="xxl"
                paddingBottom="xxl"
                paddingLeft="m"
                paddingRight="m"
                style={{ textAlign: "center" }}
              >
                <Icon
                  icon="mdi:apps"
                  style={{ fontSize: 48, color: tokens.colorBrandBackground }}
                />
                <TypographyControl fontSize="s">
                  {strings.noAppsAddedYet}
                </TypographyControl>
              </Stack>
            )}
          </Stack>
        </Stack>
      )}
    </RenderDialog>
  );
};
