import type * as React from "react";

export type FieldCollectionDataItem = Record<string, unknown>;

export enum FieldCollectionDataFieldType {
  Text = "text",
  Number = "number",
  Boolean = "boolean",
  Select = "select",
  MultiSelect = "multiSelect",
  Url = "url",
  Date = "date",
  Custom = "custom",
}

export interface IFieldCollectionDataOption {
  key: string;
  text: string;
  value?: unknown;
  disabled?: boolean;
}

export interface IFieldCollectionDataRenderContext<T extends object> {
  field: IFieldCollectionDataField<T>;
  item: T;
  value: unknown;
  rowId: string;
  rowIndex: number;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  onError: (message?: string) => void;
}

export interface IFieldCollectionDataField<T extends object = FieldCollectionDataItem> {
  id: Extract<keyof T, string>;
  label?: string;
  title?: string;
  type: FieldCollectionDataFieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  disableEdit?: boolean;
  defaultValue?: unknown;
  options?: readonly IFieldCollectionDataOption[];
  minWidth?: number;
  width?: number;
  validationDelay?: number;
  deferredValidationTime?: number;
  validate?: (
    value: unknown,
    rowIndex: number,
    item: T,
  ) => string | undefined | Promise<string | undefined>;
  onGetErrorMessage?: (
    value: unknown,
    rowIndex: number,
    item: T,
  ) => string | undefined | Promise<string | undefined>;
  renderEditor?: (
    context: IFieldCollectionDataRenderContext<T>,
  ) => React.ReactNode;
  renderValue?: (value: unknown, item: T, rowIndex: number) => React.ReactNode;
  onCustomRender?: (
    field: IFieldCollectionDataField<T>,
    value: unknown,
    onUpdate: (fieldId: string, value: unknown) => void,
    item: T,
    rowId: string,
    onCustomFieldValidation: (fieldId: string, message: string) => void,
  ) => React.ReactNode;
}

export interface IFieldCollectionDataStrings {
  manageButton: string;
  addItem: string;
  save: string;
  cancel: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyDescription: string;
  noFields: string;
  duplicateItem: string;
  deleteItem: string;
  dragToReorder: string;
  previousPage: string;
  nextPage: string;
  rowActions: string;
  required: string;
  invalidNumber: string;
  invalidUrl: string;
  invalidDate: string;
  validationSummary: string;
  validationFailed: string;
  saveFailed: string;
  item: string;
  items: string;
  pageOf: string;
  customRendererMissing: string;
}

export type FieldCollectionDataPresentation = "drawer" | "inline";
export type FieldCollectionDataDrawerSize = "small" | "medium" | "large" | "full";

export interface IFieldCollectionDataProps<
  T extends object = FieldCollectionDataItem,
> {
  fields: readonly IFieldCollectionDataField<T>[];
  value?: readonly T[];
  defaultValue?: readonly T[];
  onChange?: (items: T[]) => void;
  onChanged?: (items: T[]) => void;
  onCancel?: () => void;
  label?: string;
  description?: string;
  panelHeader?: string;
  panelDescription?: string;
  title?: string;
  manageButtonLabel?: string;
  manageBtnLabel?: string;
  saveButtonLabel?: string;
  saveBtnLabel?: string;
  cancelButtonLabel?: string;
  cancelBtnLabel?: string;
  addButtonLabel?: string;
  presentation?: FieldCollectionDataPresentation;
  usePanel?: boolean;
  drawerSize?: FieldCollectionDataDrawerSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  allowAdd?: boolean;
  disableItemCreation?: boolean;
  allowDelete?: boolean;
  disableItemDeletion?: boolean;
  allowDuplicate?: boolean;
  allowReorder?: boolean;
  enableSorting?: boolean;
  searchable?: boolean;
  pageSize?: number;
  itemsPerPage?: number;
  filter?: (searchText: string, item: T) => boolean;
  executeFiltering?: (searchText: string, item: T) => boolean;
  noDataMessage?: string;
  strings?: Partial<IFieldCollectionDataStrings>;
  getItemKey?: (item: T, index: number) => React.Key;
  createItem?: () => T | Partial<T>;
  onBeforeSave?: (
    items: T[],
  ) => string | undefined | Promise<string | undefined>;
  renderSummary?: (items: readonly T[]) => React.ReactNode;
  className?: string;
  panelClassName?: string;
  tableClassName?: string;
  style?: React.CSSProperties;
  width?: React.CSSProperties["width"];
}
