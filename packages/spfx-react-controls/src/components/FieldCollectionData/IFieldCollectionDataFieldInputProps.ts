import type {
  IFieldCollectionDataField,
  IFieldCollectionDataStrings,
} from "./IFieldCollectionDataProps";
import type { IFieldCollectionDataStyles } from "./useFieldCollectionDataStyles";

/**
 * Props of the internal per-row field input renderer of the
 * FieldCollectionData editor.
 */
export interface IFieldCollectionDataFieldInputProps<T extends object> {
  field: IFieldCollectionDataField<T>;
  item: T;
  rowId: string;
  rowIndex: number;
  disabled: boolean;
  error?: string;
  strings: IFieldCollectionDataStrings;
  styles: IFieldCollectionDataStyles;
  onChange: (value: unknown) => void;
  onError: (message?: string) => void;
  onFieldChange: (fieldId: string, value: unknown) => void;
  onFieldError: (fieldId: string, message?: string) => void;
  onValidate: () => void;
}