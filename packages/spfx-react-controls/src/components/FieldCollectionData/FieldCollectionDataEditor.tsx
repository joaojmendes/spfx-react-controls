import * as React from "react";
import {
  Button,
  MessageBar,
  MessageBarBody,
  SearchBox,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  Add20Regular,
  ChevronLeft20Regular,
  ChevronRight20Regular,
  Copy20Regular,
  Delete20Regular,
  Search20Regular,
} from "@fluentui/react-icons";
import { arrayMove } from "@dnd-kit/sortable";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { FieldCollectionDataDragContext } from "./FieldCollectionDataDragContext";
import { FieldCollectionDataFieldInput } from "./FieldCollectionDataFieldInput";
import { FieldCollectionDataSortableRow } from "./FieldCollectionDataSortableRow";
import type {
  IFieldCollectionDataField,
  IFieldCollectionDataStrings,
} from "./IFieldCollectionDataProps";
import {
  FIELD_COLLECTION_DATA_DEFAULT_ACTION_WIDTH,
  FIELD_COLLECTION_DATA_DEFAULT_MIN_WIDTH,
  FIELD_COLLECTION_DATA_VALIDATION_DELAY,
  cloneCollectionItem,
  createCollectionItem,
  formatTemplate,
  getFieldLabel,
  getPageCount,
  itemMatchesSearch,
  setFieldValue,
  validateFieldValue,
  validateFieldValueSync,
} from "./FieldCollectionData.utils";
import { useFieldCollectionDataStyles } from "./useFieldCollectionDataStyles";

interface IEditableRow<T extends object> {
  id: string;
  item: T;
}

type RowErrorMap = Record<string, Record<string, string | undefined>>;

export interface IFieldCollectionDataEditorProps<T extends object> {
  initialItems: readonly T[];
  fields: readonly IFieldCollectionDataField<T>[];
  strings: IFieldCollectionDataStrings;
  disabled: boolean;
  allowAdd: boolean;
  allowDelete: boolean;
  allowDuplicate: boolean;
  allowReorder: boolean;
  searchable: boolean;
  pageSize?: number;
  filter?: (searchText: string, item: T) => boolean;
  createItem?: () => T | Partial<T>;
  onBeforeSave?: (
    items: T[],
  ) => string | undefined | Promise<string | undefined>;
  onSave: (items: T[]) => void;
  onCancel: () => void;
  getItemKey?: (item: T, index: number) => React.Key;
  tableClassName?: string;
}

export function FieldCollectionDataEditor<T extends object>({
  initialItems,
  fields,
  strings,
  disabled,
  allowAdd,
  allowDelete,
  allowDuplicate,
  allowReorder,
  searchable,
  pageSize,
  filter,
  createItem,
  onBeforeSave,
  onSave,
  onCancel,
  getItemKey,
  tableClassName,
}: IFieldCollectionDataEditorProps<T>): React.ReactElement {
  const styles = useFieldCollectionDataStyles();
  const idSequence = React.useRef(0);
  const createRowId = React.useCallback(
    (item: T, index: number): string => {
      const sequence = idSequence.current++;
      const itemKey = getItemKey?.(item, index);
      return itemKey === undefined
        ? `field-collection-row-${sequence}`
        : `field-collection-row-${String(itemKey)}-${sequence}`;
    },
    [getItemKey],
  );
  const createRows = React.useCallback(
    (): IEditableRow<T>[] =>
      initialItems.map((item, index) => ({
        id: createRowId(item, index),
        item: cloneCollectionItem(item),
      })),
    [createRowId, initialItems],
  );

  const [rows, setRows] = React.useState<IEditableRow<T>[]>(createRows);
  const [errors, setErrors] = React.useState<RowErrorMap>({});
  const [searchText, setSearchText] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string>();
  const validationTimers = React.useRef<Map<string, number>>(new Map());
  const validationTokens = React.useRef<Map<string, number>>(new Map());

  React.useEffect(
    () => () => {
      for (const timer of validationTimers.current.values()) {
        window.clearTimeout(timer);
      }
      validationTimers.current.clear();
    },
    [],
  );

  const setFieldError = React.useCallback(
    (rowId: string, fieldId: string, message?: string): void => {
      setErrors((current) => {
        const rowErrors = { ...current[rowId] };
        if (message) {
          rowErrors[fieldId] = message;
        } else {
          delete rowErrors[fieldId];
        }
        return {
          ...current,
          [rowId]: rowErrors,
        };
      });
    },
    [],
  );

  const runAsyncValidation = React.useCallback(
    async (
      row: IEditableRow<T>,
      field: IFieldCollectionDataField<T>,
      rowIndex: number,
      item: T,
    ): Promise<void> => {
      const key = `${row.id}:${field.id}`;
      const token = (validationTokens.current.get(key) ?? 0) + 1;
      validationTokens.current.set(key, token);
      try {
        const error = await validateFieldValue(
          field,
          Reflect.get(item, field.id),
          rowIndex,
          item,
          strings,
        );
        if (validationTokens.current.get(key) === token) {
          setFieldError(row.id, field.id, error);
        }
      } catch (error) {
        if (validationTokens.current.get(key) === token) {
          setFieldError(
            row.id,
            field.id,
            error instanceof Error && error.message
              ? error.message
              : strings.validationFailed,
          );
        }
      }
    },
    [setFieldError, strings],
  );

  const validateFieldOnBlur = React.useCallback(
    (
      row: IEditableRow<T>,
      field: IFieldCollectionDataField<T>,
      rowIndex: number,
    ): void => {
      void runAsyncValidation(row, field, rowIndex, row.item);
    },
    [runAsyncValidation],
  );

  const updateField = React.useCallback(
    (
      row: IEditableRow<T>,
      field: IFieldCollectionDataField<T>,
      rowIndex: number,
      value: unknown,
    ): void => {
      const nextItem = setFieldValue(row.item, field.id, value);
      setRows((current) =>
        current.map((candidate) =>
          candidate.id === row.id
            ? { ...candidate, item: nextItem }
            : candidate,
        ),
      );
      setSaveError(undefined);

      const syncError = validateFieldValueSync(field, value, strings);
      setFieldError(row.id, field.id, syncError);

      const key = `${row.id}:${field.id}`;
      const previousTimer = validationTimers.current.get(key);
      if (previousTimer !== undefined) window.clearTimeout(previousTimer);
      const token = (validationTokens.current.get(key) ?? 0) + 1;
      validationTokens.current.set(key, token);

      if (!syncError && (field.validate || field.onGetErrorMessage)) {
        const delay =
          field.validationDelay ??
          field.deferredValidationTime ??
          FIELD_COLLECTION_DATA_VALIDATION_DELAY;
        validationTimers.current.set(
          key,
          window.setTimeout(() => {
            void runAsyncValidation(row, field, rowIndex, nextItem);
          }, delay),
        );
      }
    },
    [runAsyncValidation, setFieldError, strings],
  );

  const addRow = React.useCallback((): void => {
    const newItem = createCollectionItem(fields, createItem);
    const newRow: IEditableRow<T> = {
      id: createRowId(newItem, rows.length),
      item: newItem,
    };
    setRows((current) => [...current, newRow]);
    setSearchText("");
    setPage(getPageCount(rows.length + 1, pageSize));
    setSaveError(undefined);
  }, [createItem, createRowId, fields, pageSize, rows.length]);

  const duplicateRow = React.useCallback(
    (row: IEditableRow<T>, index: number): void => {
      const duplicateItem = cloneCollectionItem(row.item);
      const duplicate: IEditableRow<T> = {
        id: createRowId(duplicateItem, index + 1),
        item: duplicateItem,
      };
      setRows((current) => [
        ...current.slice(0, index + 1),
        duplicate,
        ...current.slice(index + 1),
      ]);
      setSaveError(undefined);
    },
    [createRowId],
  );

  const deleteRow = React.useCallback((rowId: string): void => {
    setRows((current) => current.filter((row) => row.id !== rowId));
    setErrors((current) => {
      const next = { ...current };
      delete next[rowId];
      return next;
    });
    setSaveError(undefined);
  }, []);

  const reorderRows = React.useCallback(
    (activeRowId: string, overRowId: string): void => {
      setRows((current) => {
        const fromIndex = current.findIndex((row) => row.id === activeRowId);
        const toIndex = current.findIndex((row) => row.id === overRowId);
        return fromIndex < 0 || toIndex < 0
          ? current
          : arrayMove(current, fromIndex, toIndex);
      });
      setSaveError(undefined);
    },
    [],
  );

  const filteredRows = React.useMemo(() => {
    if (!searchText.trim()) return rows.map((row, index) => ({ row, index }));
    return rows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) =>
        filter
          ? filter(searchText, row.item)
          : itemMatchesSearch(row.item, fields, searchText),
      );
  }, [fields, filter, rows, searchText]);

  const pageCount = getPageCount(filteredRows.length, pageSize);
  React.useEffect(() => {
    setPage((current) => Math.min(Math.max(current, 1), pageCount));
  }, [pageCount]);

  const visibleRows = React.useMemo(() => {
    if (!pageSize || pageSize <= 0) return filteredRows;
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);
  const visibleRowIds = React.useMemo(
    () => visibleRows.map(({ row }) => row.id),
    [visibleRows],
  );

  const validateAll = React.useCallback(async (): Promise<boolean> => {
    const nextErrors: RowErrorMap = {};
    let valid = true;

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
      const row = rows[rowIndex];
      if (!row) continue;
      for (const field of fields) {
        const error = await validateFieldValue(
          field,
          Reflect.get(row.item, field.id),
          rowIndex,
          row.item,
          strings,
        );
        if (!error) continue;
        valid = false;
        nextErrors[row.id] = {
          ...nextErrors[row.id],
          [field.id]: error,
        };
      }
    }

    setErrors(nextErrors);
    return valid;
  }, [fields, rows, strings]);

  const save = React.useCallback(async (): Promise<void> => {
    setIsSaving(true);
    setSaveError(undefined);

    try {
      const valid = await validateAll();
      if (!valid) {
        setSaveError(strings.validationSummary);
        return;
      }

      const items = rows.map((row) => cloneCollectionItem(row.item));
      const beforeSaveError = await onBeforeSave?.(items);
      if (beforeSaveError) {
        setSaveError(beforeSaveError);
        return;
      }

      onSave(items);
    } catch (error) {
      setSaveError(
        error instanceof Error && error.message
          ? error.message
          : strings.saveFailed,
      );
    } finally {
      setIsSaving(false);
    }
  }, [
    onBeforeSave,
    onSave,
    rows,
    strings.saveFailed,
    strings.validationSummary,
    validateAll,
  ]);

  const hasFieldErrors = Object.values(errors).some((rowErrors) =>
    Object.values(rowErrors).some(Boolean),
  );
  const dragDisabled = disabled || !allowReorder || Boolean(searchText.trim());
  const hasVisibleRows = visibleRows.length > 0;
  const pageLabel = formatTemplate(strings.pageOf, page, pageCount);

  return (
    <Stack direction="vertical" gap="m" className={styles.editor}>
      <Stack
        direction="horizontal"
        justifyContent="space-between"
        alignItems="center"
        gap="m"
        wrap
        className={styles.toolbar}
      >
        {searchable ? (
          <SearchBox
            className={styles.search}
            value={searchText}
            placeholder={strings.searchPlaceholder}
            contentBefore={<Search20Regular aria-hidden />}
            onChange={(_event, data) => {
              setSearchText(data.value);
              setPage(1);
            }}
            disabled={disabled}
          />
        ) : (
          <Stack />
        )}
        {allowAdd ? (
          <Button
            appearance="primary"
            icon={<Add20Regular />}
            onClick={addRow}
            disabled={disabled}
          >
            {strings.addItem}
          </Button>
        ) : null}
      </Stack>

      {saveError ? (
        <MessageBar intent="error" aria-live="polite">
          <MessageBarBody>
            <TypographyControl fontSize="s">{saveError}</TypographyControl>
          </MessageBarBody>
        </MessageBar>
      ) : null}

      {hasVisibleRows ? (
        <Stack className={styles.tableViewport}>
          <FieldCollectionDataDragContext
            rowIds={visibleRowIds}
            onReorder={reorderRows}
          >
            <Table
              size="small"
              aria-label={strings.items}
              className={`${styles.table} ${tableClassName ?? ""}`}
            >
              <TableHeader>
                <TableRow>
                  {allowReorder ? (
                    <TableHeaderCell aria-label={strings.dragToReorder} />
                  ) : null}
                  {fields.map((field) => (
                    <TableHeaderCell
                      key={field.id}
                      style={{
                        minWidth:
                          field.minWidth ??
                          field.width ??
                          FIELD_COLLECTION_DATA_DEFAULT_MIN_WIDTH,
                        width: field.width,
                      }}
                    >
                      <Stack
                        direction="horizontal"
                        gap="xs"
                        alignItems="center"
                      >
                        <TypographyControl fontSize="xs" fontWeight="semibold">
                          {getFieldLabel(field)}
                        </TypographyControl>
                        {field.required ? (
                          <TypographyControl
                            fontSize="xs"
                            color={tokens.colorPaletteRedForeground1}
                            aria-hidden
                          >
                            *
                          </TypographyControl>
                        ) : null}
                      </Stack>
                    </TableHeaderCell>
                  ))}
                  {allowDuplicate || allowDelete ? (
                    <TableHeaderCell
                      style={{
                        width: FIELD_COLLECTION_DATA_DEFAULT_ACTION_WIDTH,
                      }}
                      aria-label={strings.rowActions}
                    />
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map(({ row, index }) => (
                  <FieldCollectionDataSortableRow
                    key={row.id}
                    rowId={row.id}
                    showDragHandle={allowReorder}
                    dragDisabled={dragDisabled}
                    dragLabel={strings.dragToReorder}
                    styles={styles}
                  >
                    {fields.map((field) => (
                      <TableCell
                        key={`${row.id}:${field.id}`}
                        className={styles.fieldCell}
                        style={{
                          minWidth:
                            field.minWidth ??
                            field.width ??
                            FIELD_COLLECTION_DATA_DEFAULT_MIN_WIDTH,
                          width: field.width,
                        }}
                      >
                        <FieldCollectionDataFieldInput
                          field={field}
                          item={row.item}
                          rowId={row.id}
                          rowIndex={index}
                          disabled={disabled}
                          error={errors[row.id]?.[field.id]}
                          strings={strings}
                          styles={styles}
                          onChange={(value) =>
                            updateField(row, field, index, value)
                          }
                          onError={(message) =>
                            setFieldError(row.id, field.id, message)
                          }
                          onFieldChange={(fieldId, value) => {
                            const targetField = fields.find(
                              (candidate) => candidate.id === fieldId,
                            );
                            if (targetField) {
                              updateField(row, targetField, index, value);
                            }
                          }}
                          onFieldError={(fieldId, message) =>
                            setFieldError(row.id, fieldId, message)
                          }
                          onValidate={() =>
                            validateFieldOnBlur(row, field, index)
                          }
                        />
                      </TableCell>
                    ))}
                    {allowDuplicate || allowDelete ? (
                      <TableCell className={styles.actionCell}>
                        <Stack direction="horizontal" gap="xs">
                          {allowDuplicate ? (
                            <Tooltip
                              content={strings.duplicateItem}
                              relationship="label"
                            >
                              <Button
                                appearance="subtle"
                                icon={<Copy20Regular />}
                                aria-label={strings.duplicateItem}
                                disabled={disabled}
                                onClick={() => duplicateRow(row, index)}
                              />
                            </Tooltip>
                          ) : null}
                          {allowDelete ? (
                            <Tooltip
                              content={strings.deleteItem}
                              relationship="label"
                            >
                              <Button
                                appearance="subtle"
                                icon={<Delete20Regular />}
                                aria-label={strings.deleteItem}
                                disabled={disabled}
                                onClick={() => deleteRow(row.id)}
                              />
                            </Tooltip>
                          ) : null}
                        </Stack>
                      </TableCell>
                    ) : null}
                  </FieldCollectionDataSortableRow>
                ))}
              </TableBody>
            </Table>
          </FieldCollectionDataDragContext>
        </Stack>
      ) : (
        <Stack
          direction="vertical"
          alignItems="center"
          justifyContent="center"
          gap="s"
          padding="l"
          className={styles.emptyState}
        >
          <TypographyControl fontWeight="semibold">
            {strings.emptyTitle}
          </TypographyControl>
          <TypographyControl
            fontSize="s"
            color={tokens.colorNeutralForeground3}
          >
            {strings.emptyDescription}
          </TypographyControl>
          {allowAdd ? (
            <Button
              appearance="primary"
              icon={<Add20Regular />}
              onClick={addRow}
              disabled={disabled}
            >
              {strings.addItem}
            </Button>
          ) : null}
        </Stack>
      )}

      {pageCount > 1 ? (
        <Stack
          direction="horizontal"
          justifyContent="center"
          alignItems="center"
          gap="s"
        >
          <Button
            appearance="subtle"
            size="small"
            icon={<ChevronLeft20Regular />}
            aria-label={strings.previousPage}
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          />
          <TypographyControl fontSize="xs">{pageLabel}</TypographyControl>
          <Button
            appearance="subtle"
            size="small"
            icon={<ChevronRight20Regular />}
            aria-label={strings.nextPage}
            disabled={page >= pageCount}
            onClick={() =>
              setPage((current) => Math.min(pageCount, current + 1))
            }
          />
        </Stack>
      ) : null}

      <Stack
        direction="horizontal"
        justifyContent="flex-end"
        alignItems="center"
        gap="s"
        padding="m"
        className={styles.footer}
      >
        {hasFieldErrors ? (
          <TypographyControl
            fontSize="xs"
            color={tokens.colorPaletteRedForeground1}
          >
            {strings.validationSummary}
          </TypographyControl>
        ) : null}
        <Button appearance="secondary" onClick={onCancel} disabled={isSaving}>
          {strings.cancel}
        </Button>
        <Button
          appearance="primary"
          onClick={() => void save()}
          disabled={isSaving || fields.length === 0}
        >
          {isSaving ? <Spinner size="tiny" /> : strings.save}
        </Button>
      </Stack>
    </Stack>
  );
}
