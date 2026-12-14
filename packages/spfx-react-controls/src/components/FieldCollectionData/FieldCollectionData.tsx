import * as React from "react";
import {
  Badge,
  Button,
  MessageBar,
  MessageBarBody,
  tokens,
} from "@fluentui/react-components";
import { EditSettings20Regular } from "@fluentui/react-icons";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { RenderDrawer } from "../RenderDrawer";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { FieldCollectionDataEditor } from "./FieldCollectionDataEditor";
import type {
  FieldCollectionDataItem,
  IFieldCollectionDataProps,
  IFieldCollectionDataStrings,
} from "./IFieldCollectionDataProps";
import {
  DEFAULT_FIELD_COLLECTION_DATA_STRINGS,
  cloneCollectionItem,
  getItemCountLabel,
} from "./FieldCollectionData.utils";
import { useFieldCollectionDataStyles } from "./useFieldCollectionDataStyles";

const DEFAULT_DRAWER_SIZE = "large" as const;

export function FieldCollectionData<
  T extends object = FieldCollectionDataItem,
>({
  fields,
  value,
  defaultValue,
  onChange,
  onChanged,
  onCancel,
  label,
  title,
  description,
  panelHeader,
  panelDescription,
  manageButtonLabel,
  manageBtnLabel,
  saveButtonLabel,
  saveBtnLabel,
  cancelButtonLabel,
  cancelBtnLabel,
  addButtonLabel,
  presentation,
  usePanel,
  drawerSize = DEFAULT_DRAWER_SIZE,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  allowAdd,
  disableItemCreation,
  allowDelete,
  disableItemDeletion,
  allowDuplicate = true,
  allowReorder,
  enableSorting,
  searchable = true,
  pageSize,
  itemsPerPage,
  filter,
  executeFiltering,
  noDataMessage,
  strings: stringsOverride,
  getItemKey,
  createItem,
  onBeforeSave,
  renderSummary,
  className,
  panelClassName,
  tableClassName,
  style,
  width = "100%",
}: IFieldCollectionDataProps<T>): React.ReactElement {
  const commonStrings = useCommonStrings();
  const styles = useFieldCollectionDataStyles();
  const [internalItems, setInternalItems] = React.useState<T[]>(() =>
    (defaultValue ?? []).map(cloneCollectionItem),
  );
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [editorVersion, setEditorVersion] = React.useState(0);

  const items = value === undefined ? internalItems : value;
  const resolvedOpen = open ?? internalOpen;
  const resolvedPresentation =
    presentation ?? (usePanel === false ? "inline" : "drawer");
  const resolvedStrings = React.useMemo<IFieldCollectionDataStrings>(
    () => ({
      ...DEFAULT_FIELD_COLLECTION_DATA_STRINGS,
      searchPlaceholder: commonStrings.searchPlaceholder,
      dragToReorder: commonStrings.dragToReorder,
      manageButton:
        manageButtonLabel ??
        manageBtnLabel ??
        DEFAULT_FIELD_COLLECTION_DATA_STRINGS.manageButton,
      save: saveButtonLabel ?? saveBtnLabel ?? commonStrings.save,
      cancel: cancelButtonLabel ?? cancelBtnLabel ?? commonStrings.cancel,
      addItem: addButtonLabel ?? DEFAULT_FIELD_COLLECTION_DATA_STRINGS.addItem,
      emptyTitle:
        noDataMessage ?? DEFAULT_FIELD_COLLECTION_DATA_STRINGS.emptyTitle,
      ...stringsOverride,
    }),
    [
      addButtonLabel,
      cancelBtnLabel,
      cancelButtonLabel,
      commonStrings.cancel,
      commonStrings.dragToReorder,
      commonStrings.save,
      commonStrings.searchPlaceholder,
      manageBtnLabel,
      manageButtonLabel,
      noDataMessage,
      saveBtnLabel,
      saveButtonLabel,
      stringsOverride,
    ],
  );

  const changeOpen = React.useCallback(
    (nextOpen: boolean): void => {
      if (open === undefined) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );

  const commit = React.useCallback(
    (nextItems: T[]): void => {
      const clonedItems = nextItems.map(cloneCollectionItem);
      if (value === undefined) setInternalItems(clonedItems);
      onChange?.(clonedItems);
      onChanged?.(clonedItems);
    },
    [onChange, onChanged, value],
  );

  const cancel = React.useCallback((): void => {
    onCancel?.();
    setEditorVersion((version) => version + 1);
    if (resolvedPresentation === "drawer") changeOpen(false);
  }, [changeOpen, onCancel, resolvedPresentation]);

  const save = React.useCallback(
    (nextItems: T[]): void => {
      commit(nextItems);
      setEditorVersion((version) => version + 1);
      if (resolvedPresentation === "drawer") changeOpen(false);
    },
    [changeOpen, commit, resolvedPresentation],
  );

  const resolvedAllowAdd = allowAdd ?? !disableItemCreation;
  const resolvedAllowDelete = allowDelete ?? !disableItemDeletion;
  const resolvedAllowReorder = allowReorder ?? enableSorting ?? false;
  const resolvedPageSize = pageSize ?? itemsPerPage;
  const resolvedFilter = filter ?? executeFiltering;
  const countLabel = getItemCountLabel(items.length, resolvedStrings);
  const resolvedLabel = label ?? title;
  const resolvedPanelTitle =
    panelHeader ?? resolvedLabel ?? resolvedStrings.manageButton;
  const hasFields = fields.length > 0;

  const editor = (
    <FieldCollectionDataEditor
      key={`${editorVersion}:${resolvedPresentation}`}
      initialItems={items}
      fields={fields}
      strings={resolvedStrings}
      disabled={disabled}
      allowAdd={resolvedAllowAdd}
      allowDelete={resolvedAllowDelete}
      allowDuplicate={allowDuplicate}
      allowReorder={resolvedAllowReorder}
      searchable={searchable}
      pageSize={resolvedPageSize}
      filter={resolvedFilter}
      createItem={createItem}
      onBeforeSave={onBeforeSave}
      onSave={save}
      onCancel={cancel}
      getItemKey={getItemKey}
      tableClassName={tableClassName}
    />
  );

  return (
    <Stack
      direction="vertical"
      gap="s"
      width={width}
      className={`${styles.root} ${className ?? ""}`}
      style={style}
    >
      {resolvedLabel ? (
        <TypographyControl fontWeight="semibold">
          {resolvedLabel}
        </TypographyControl>
      ) : null}
      {description ? (
        <TypographyControl
          fontSize="s"
          color={tokens.colorNeutralForeground3}
          wrap
        >
          {description}
        </TypographyControl>
      ) : null}

      {!hasFields ? (
        <MessageBar intent="error">
          <MessageBarBody>
            <TypographyControl fontSize="s">
              {resolvedStrings.noFields}
            </TypographyControl>
          </MessageBarBody>
        </MessageBar>
      ) : null}

      {!hasFields ? null : resolvedPresentation === "inline" ? (
        editor
      ) : (
        <>
          <Stack
            direction="horizontal"
            justifyContent="space-between"
            alignItems="center"
            gap="m"
            wrap
            className={styles.summary}
          >
            <Stack direction="vertical" gap="xs">
              <Badge appearance="tint" color="brand">
                {countLabel}
              </Badge>
              {renderSummary ? (
                renderSummary(items)
              ) : (
                <TypographyControl fontSize="xs">
                  {resolvedStrings.manageButton}
                </TypographyControl>
              )}
            </Stack>
            <Button
              appearance="secondary"
              icon={<EditSettings20Regular />}
              onClick={() => changeOpen(true)}
              disabled={disabled || !hasFields}
            >
              {resolvedStrings.manageButton}
            </Button>
          </Stack>

          {resolvedOpen ? (
            <RenderDrawer
              isOpen
              onOpenChange={(nextOpen) => {
                if (!nextOpen) cancel();
              }}
              title={resolvedPanelTitle}
              size={drawerSize}
              classNameBody={panelClassName}
            >
              {panelDescription ? (
                <Stack direction="vertical" gap="m" marginBottom="m">
                  <TypographyControl fontSize="s" wrap>
                    {panelDescription}
                  </TypographyControl>
                </Stack>
              ) : null}
              {editor}
            </RenderDrawer>
          ) : null}
        </>
      )}
    </Stack>
  );
}

FieldCollectionData.displayName = "FieldCollectionData";
