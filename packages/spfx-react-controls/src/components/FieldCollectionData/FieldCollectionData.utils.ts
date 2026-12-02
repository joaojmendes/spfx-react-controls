import type {
  IFieldCollectionDataField,
  IFieldCollectionDataOption,
  IFieldCollectionDataStrings,
} from "./IFieldCollectionDataProps";
import { FieldCollectionDataFieldType } from "./IFieldCollectionDataProps";

export const FIELD_COLLECTION_DATA_VALIDATION_DELAY = 200;
export const FIELD_COLLECTION_DATA_DEFAULT_MIN_WIDTH = 176;
export const FIELD_COLLECTION_DATA_DEFAULT_ACTION_WIDTH = 148;

export const DEFAULT_FIELD_COLLECTION_DATA_STRINGS: IFieldCollectionDataStrings = {
  manageButton: "Manage collection",
  addItem: "Add item",
  save: "Save",
  cancel: "Cancel",
  searchPlaceholder: "Search collection",
  emptyTitle: "No items yet",
  emptyDescription: "Add an item to start building this collection.",
  noFields: "Add at least one field before managing this collection.",
  duplicateItem: "Duplicate item",
  deleteItem: "Delete item",
  dragToReorder: "Drag to reorder",
  previousPage: "Previous page",
  nextPage: "Next page",
  rowActions: "Row actions",
  required: "This field is required.",
  invalidNumber: "Enter a valid number.",
  invalidUrl: "Enter an http or https URL.",
  invalidDate: "Enter a valid date.",
  validationSummary: "Fix the highlighted fields before saving.",
  validationFailed: "Validation could not be completed.",
  saveFailed: "The collection could not be saved.",
  item: "item",
  items: "items",
  pageOf: "Page {0} of {1}",
  customRendererMissing: "A custom editor is required for this field.",
};

export function getFieldLabel<T extends object>(
  field: IFieldCollectionDataField<T>,
): string {
  return field.label ?? field.title ?? field.id;
}

export function getFieldValue<T extends object>(
  item: T,
  field: IFieldCollectionDataField<T>,
): unknown {
  return Reflect.get(item, field.id);
}

export function setFieldValue<T extends object>(
  item: T,
  fieldId: string,
  value: unknown,
): T {
  return {
    ...item,
    [fieldId]: value,
  };
}

export function cloneCollectionItem<T extends object>(item: T): T {
  const cloned = { ...item };
  for (const [key, value] of Object.entries(cloned)) {
    if (Array.isArray(value)) {
      Object.assign(cloned, { [key]: [...value] });
    }
  }
  return cloned;
}

export function createCollectionItem<T extends object>(
  fields: readonly IFieldCollectionDataField<T>[],
  createItem?: () => T | Partial<T>,
): T {
  const item: Record<string, unknown> = {
    ...(createItem?.() ?? {}),
  };

  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(item, field.id)) continue;

    if (field.defaultValue !== undefined) {
      item[field.id] = Array.isArray(field.defaultValue)
        ? [...field.defaultValue]
        : field.defaultValue;
    } else if (field.type === FieldCollectionDataFieldType.Boolean) {
      item[field.id] = false;
    } else if (field.type === FieldCollectionDataFieldType.MultiSelect) {
      item[field.id] = [];
    } else {
      item[field.id] = "";
    }
  }

  return item as T;
}

export function isEmptyFieldValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export function validateFieldValueSync<T extends object>(
  field: IFieldCollectionDataField<T>,
  value: unknown,
  strings: IFieldCollectionDataStrings,
): string | undefined {
  if (
    field.type === FieldCollectionDataFieldType.Custom &&
    !field.renderEditor &&
    !field.onCustomRender
  ) {
    return strings.customRendererMissing;
  }

  if (field.required && isEmptyFieldValue(value)) {
    return strings.required;
  }

  if (isEmptyFieldValue(value)) return undefined;

  if (
    field.type === FieldCollectionDataFieldType.Number &&
    (typeof value === "number"
      ? !Number.isFinite(value)
      : !Number.isFinite(Number(value)))
  ) {
    return strings.invalidNumber;
  }

  if (field.type === FieldCollectionDataFieldType.Url) {
    try {
      const url = new URL(String(value));
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return strings.invalidUrl;
      }
    } catch {
      return strings.invalidUrl;
    }
  }

  if (field.type === FieldCollectionDataFieldType.Date) {
    const date = value instanceof Date ? value : new Date(String(value));
    if (Number.isNaN(date.getTime())) {
      return strings.invalidDate;
    }
  }

  return undefined;
}

export async function validateFieldValue<T extends object>(
  field: IFieldCollectionDataField<T>,
  value: unknown,
  rowIndex: number,
  item: T,
  strings: IFieldCollectionDataStrings,
): Promise<string | undefined> {
  const syncError = validateFieldValueSync(field, value, strings);
  if (syncError) return syncError;

  const validator = field.validate ?? field.onGetErrorMessage;
  if (!validator) return undefined;

  const result = await validator(value, rowIndex, item);
  return result?.trim() || undefined;
}

export function getOptionForValue(
  options: readonly IFieldCollectionDataOption[],
  value: unknown,
): IFieldCollectionDataOption | undefined {
  return options.find((option) => getOptionValue(option) === value);
}

export function getOptionValue(option: IFieldCollectionDataOption): unknown {
  return option.value ?? option.key;
}

export function getSelectedOptionKeys<T extends object>(
  field: IFieldCollectionDataField<T>,
  value: unknown,
): string[] {
  const values = Array.isArray(value)
    ? value
    : isEmptyFieldValue(value)
      ? []
      : [value];
  const options = field.options ?? [];
  return options
    .filter((option) => values.includes(getOptionValue(option)))
    .map((option) => option.key);
}

export function getDateInputValue(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  if (typeof value !== "string" || value.length === 0) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return getDateInputValue(parsed);
}

export function getFieldDisplayValue<T extends object>(
  field: IFieldCollectionDataField<T>,
  value: unknown,
): string {
  if (field.type === FieldCollectionDataFieldType.Boolean) {
    return value ? "Yes" : "No";
  }

  if (field.type === FieldCollectionDataFieldType.Select ||
      field.type === FieldCollectionDataFieldType.MultiSelect) {
    const values = Array.isArray(value) ? value : [value];
    return (field.options ?? [])
      .filter((option) => values.includes(getOptionValue(option)))
      .map((option) => option.text)
      .join(", ");
  }

  if (field.type === FieldCollectionDataFieldType.Date) {
    const date = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
  }

  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

export function itemMatchesSearch<T extends object>(
  item: T,
  fields: readonly IFieldCollectionDataField<T>[],
  searchText: string,
): boolean {
  const query = searchText.trim().toLocaleLowerCase();
  if (!query) return true;

  return fields.some((field) =>
    getFieldDisplayValue(field, getFieldValue(item, field))
      .toLocaleLowerCase()
      .includes(query),
  );
}

export function getPageCount(itemCount: number, pageSize?: number): number {
  if (!pageSize || pageSize <= 0) return 1;
  return Math.max(1, Math.ceil(itemCount / pageSize));
}

export function getItemCountLabel(
  count: number,
  strings: IFieldCollectionDataStrings,
): string {
  return `${count} ${count === 1 ? strings.item : strings.items}`;
}

export function formatTemplate(
  template: string,
  ...values: Array<string | number>
): string {
  return template.replace(/\{(\d+)\}/g, (match, index: string) => {
    const value = values[Number(index)];
    return value === undefined ? match : String(value);
  });
}
