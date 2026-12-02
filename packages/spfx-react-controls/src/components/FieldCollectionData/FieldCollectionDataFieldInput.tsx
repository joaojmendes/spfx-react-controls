import * as React from "react";
import {
  Checkbox,
  Dropdown,
  Field,
  Input,
  Option,
  type OptionOnSelectData,
  type SelectionEvents,
} from "@fluentui/react-components";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type {
  IFieldCollectionDataField,
  IFieldCollectionDataStrings,
} from "./IFieldCollectionDataProps";
import { FieldCollectionDataFieldType } from "./IFieldCollectionDataProps";
import {
  getDateInputValue,
  getFieldLabel,
  getFieldValue,
  getOptionValue,
  getSelectedOptionKeys,
} from "./FieldCollectionData.utils";
import type { IFieldCollectionDataStyles } from "./useFieldCollectionDataStyles";

interface IFieldCollectionDataFieldInputProps<T extends object> {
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

export function FieldCollectionDataFieldInput<T extends object>({
  field,
  item,
  rowId,
  rowIndex,
  disabled,
  error,
  strings,
  styles,
  onChange,
  onError,
  onFieldChange,
  onFieldError,
  onValidate,
}: IFieldCollectionDataFieldInputProps<T>): React.ReactElement {
  const value = getFieldValue(item, field);
  const fieldLabel = getFieldLabel(field);
  const fieldDisabled =
    disabled || field.disabled === true || field.readOnly === true ||
    field.disableEdit === true;
  const ariaLabel = `${fieldLabel}, row ${rowIndex + 1}`;
  const validationState = error ? "error" : "none";

  if (fieldDisabled && field.renderValue) {
    return (
      <Stack gap="xs" role={error ? "alert" : undefined}>
        {field.renderValue(value, item, rowIndex)}
      </Stack>
    );
  }

  if (field.type === FieldCollectionDataFieldType.Custom) {
    const renderContext = {
      field,
      item,
      value,
      rowId,
      rowIndex,
      disabled: fieldDisabled,
      error,
      onChange,
      onError,
    };
    const customEditor =
      field.renderEditor?.(renderContext) ??
      field.onCustomRender?.(
        field,
        value,
        onFieldChange,
        item,
        rowId,
        (fieldId, message) => onFieldError(fieldId, message || undefined),
      );

    return customEditor ? (
      <Stack gap="xs">
        {customEditor}
        {error ? (
          <TypographyControl
            fontSize="xs"
            className={styles.fieldError}
          >
            {error}
          </TypographyControl>
        ) : null}
      </Stack>
    ) : (
      <Stack gap="xs" className={styles.fieldError} role="alert">
        <TypographyControl fontSize="xs">
          {strings.customRendererMissing}
        </TypographyControl>
      </Stack>
    );
  }

  if (field.type === FieldCollectionDataFieldType.Boolean) {
    return (
      <Field
        validationState={validationState}
        validationMessage={error}
      >
        <Checkbox
          checked={Boolean(value)}
          onChange={(_event, data) => onChange(Boolean(data.checked))}
          disabled={fieldDisabled}
          aria-label={ariaLabel}
        />
      </Field>
    );
  }

  if (
    field.type === FieldCollectionDataFieldType.Select ||
    field.type === FieldCollectionDataFieldType.MultiSelect
  ) {
    const options = field.options ?? [];
    const selectedOptionKeys = getSelectedOptionKeys(field, value);
    const selectedText = options
      .filter((option) => selectedOptionKeys.includes(option.key))
      .map((option) => option.text)
      .join(", ");

    const handleOptionSelect = (
      _event: SelectionEvents,
      data: OptionOnSelectData,
    ): void => {
      if (field.type === FieldCollectionDataFieldType.MultiSelect) {
        onChange(
          data.selectedOptions
            .map((key) => options.find((option) => option.key === key))
            .filter((option) => option !== undefined)
            .map((option) => getOptionValue(option)),
        );
        return;
      }

      const option = options.find(
        (candidate) => candidate.key === data.optionValue,
      );
      onChange(option ? getOptionValue(option) : undefined);
    };

    return (
      <Field
        validationState={validationState}
        validationMessage={error}
        required={field.required}
      >
        <Dropdown
          multiselect={field.type === FieldCollectionDataFieldType.MultiSelect}
          value={selectedText}
          selectedOptions={selectedOptionKeys}
          placeholder={field.placeholder ?? fieldLabel}
          disabled={fieldDisabled}
          aria-label={ariaLabel}
          onOptionSelect={handleOptionSelect}
          onBlur={onValidate}
        >
          {options.map((option) => (
            <Option
              key={option.key}
              value={option.key}
              disabled={option.disabled}
            >
              {option.text}
            </Option>
          ))}
        </Dropdown>
      </Field>
    );
  }

  const inputType =
    field.type === FieldCollectionDataFieldType.Url
      ? "url"
      : field.type === FieldCollectionDataFieldType.Date
        ? "date"
        : field.type === FieldCollectionDataFieldType.Number
          ? "number"
          : "text";
  const inputValue =
    field.type === FieldCollectionDataFieldType.Date
      ? getDateInputValue(value)
      : value === undefined || value === null
        ? ""
        : String(value);

  return (
    <Field
      validationState={validationState}
      validationMessage={error}
      required={field.required}
    >
      <Input
        type={inputType}
        value={inputValue}
        placeholder={field.placeholder ?? fieldLabel}
        disabled={fieldDisabled}
        readOnly={field.readOnly || field.disableEdit}
        aria-label={ariaLabel}
        aria-invalid={Boolean(error)}
        onBlur={onValidate}
        onChange={(_event, data) => {
          if (field.type === FieldCollectionDataFieldType.Number) {
            onChange(data.value === "" ? undefined : Number(data.value));
            return;
          }
          if (field.type === FieldCollectionDataFieldType.Date) {
            onChange(data.value ? new Date(`${data.value}T00:00:00`) : undefined);
            return;
          }
          onChange(data.value);
        }}
      />
    </Field>
  );
}
