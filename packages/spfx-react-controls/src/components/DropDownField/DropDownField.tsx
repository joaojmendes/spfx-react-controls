import * as React from 'react';
import { useState } from 'react';

import {
  Dropdown,
  Field,
  mergeClasses,
  Option,
  OptionOnSelectData,
  SelectionEvents,
} from '@fluentui/react-components';
import {
  CheckmarkCircle12Filled,
  ErrorCircle12Filled,
  Warning12Filled,
} from '@fluentui/react-icons';

import { IDropdownFieldProps } from './IDropDownFieldProps';
import { useDropdownFieldStyles } from './useDropdownFieldStyles';
 

export const DropdownField: React.FC<IDropdownFieldProps> = ({
  options,
  onChange,
  renderItem,
  validate,
  label,
  placeholder,
  defaultValue,
  value,
  message,
  messageType,
  required,
  size,
  hint,
  open,
  onOpenChange,
  showSelectedIcon,
  listMaxHeight,
  disabled,
  className,
  style,
}) => {
  const isControlled = value !== undefined;

  const resolveOption = (val: string | undefined) =>
    val ? options.find(o => o.value === val) : undefined;

  const initialValue = isControlled ? value : (defaultValue ?? "");
  const initialOption = resolveOption(initialValue);

  const [internalValue, setInternalValue] = useState<string>(initialValue);
  const [internalText, setInternalText] = useState<string>(initialOption?.text ?? "");
  const [error, setError] = useState<string>("");

  // Sync internal state when the controlled value changes externally
  React.useEffect(() => {
    if (isControlled) {
      const opt = resolveOption(value);
      setInternalValue(value ?? "");
      setInternalText(opt?.text ?? "");
    }
  
  }, [value, isControlled]);

  const selectedValue = isControlled ? (value ?? "") : internalValue;
  const selectedText = isControlled
    ? (resolveOption(value)?.text ?? internalText)
    : internalText;
  const styles = useDropdownFieldStyles(listMaxHeight);

  const handleSelectionChange = (_event: SelectionEvents, data: OptionOnSelectData): void => {
    const newValue = data.optionValue ?? "";
    const newText = data.optionText ?? "";

    if (!isControlled) {
      setInternalValue(newValue);
      setInternalText(newText);
    }

    const validationError = validate ? validate(newValue) : "";
    setError(validationError);

    if (!validationError && onChange) {
      onChange(newValue);
    }
  };

  // Memoize the validation state
  const validationState = React.useMemo(() => {
    return error ? "error" : messageType === "warning" ? "warning" : messageType === "info" ? "success" : "none";
  }, [error, messageType]); // Dependencies for memoization

  // Use the custom message if provided, otherwise use the validation error
  const validationMessage = React.useMemo(() => error || message, [error, message]); // Dependencies for memoization

  const getValidationIcon = React.useCallback(() => {
    switch (validationState) {
      case "error":
        return <ErrorCircle12Filled />;
      case "warning":
        return <Warning12Filled />;
      case "success":
        return <CheckmarkCircle12Filled />;
      default:
        return null;
    }
  }, [validationState]);

   
  return (
    <Field
      label={label}
      required={required}
      validationMessage={validationMessage}
      validationMessageIcon={getValidationIcon()}
      size={size}
      hint={hint}
      validationState={validationState} // Set the validation state
    >
      <Dropdown
        disabled={disabled}
        
        placeholder={placeholder}
        onOptionSelect={handleSelectionChange}
        value={selectedText}
        selectedOptions={selectedValue ? [selectedValue] : []}
        className={mergeClasses(styles.dropdownRoot, className)}
        style={style}
        open={open}
        onOpenChange={onOpenChange}
        listbox={listMaxHeight !== undefined ? { className: styles.listboxScrollable } : undefined}
        button={showSelectedIcon ? {
          children: (() => {
            const selectedOption = options.find(o => o.value === selectedValue);
            const icon = selectedOption?.icon ?? selectedOption?.checkIcon;
            return (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {icon && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0, fontSize: '20px' }}>
                    {icon}
                  </span>
                )}
                {selectedText || placeholder}
              </span>
            );
          })()
        } : undefined}
      >
        {options.map((option) => {
          const optionIcon = option.icon ?? option.checkIcon;
          return (
            <Option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              as={option.as}
              text={option.text || ""}
            >
              {option.onRender ? (
                option.onRender()
              ) : renderItem ? (
                renderItem(option)
              ) : (
                <>
                  {optionIcon && (
                    <span style={{ marginRight: 4, display: 'inline-flex', alignItems: 'center', fontSize: '20px' }}>
                      {optionIcon}
                    </span>
                  )}
                  {option.text}
                </>
              )}
            </Option>
          );
        })}
      </Dropdown>
    </Field>
  );
};
