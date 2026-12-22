import * as React from 'react';
import { useState, useCallback, useMemo } from 'react';

import {
  Field,
  Input,
  InputOnChangeData,
} from '@fluentui/react-components';
import {
  CheckmarkCircle12Filled,
  ErrorCircle12Filled,
  Warning12Filled,
} from '@fluentui/react-icons';

import { IInputFieldProps } from './IInputFieldProps';
import { useInputFieldStyles } from './useInputFieldStyles';
import { useInputFieldStrings } from '../../localization';

export const InputField: React.FC<IInputFieldProps> = ({
  value: controlledValue,
  type = 'text',
  shape = 'normal',
  onChange,
  onChangeRaw,
  validate,
  label,
  placeholder,
  message,
  messageType,
  required,
  size,
  hint,
  disabled,
  readOnly,
  min,
  max,
  step,
  maxLength,
  contentBefore,
  contentAfter,
}) => {
  const [internalValue, setInternalValue] = useState<string>(
    controlledValue !== undefined ? String(controlledValue) : ''
  );
  const [error, setError] = useState<string>('');
  const styles = useInputFieldStyles();
  const strings = useInputFieldStrings();

  // When the controlled value changes externally (e.g. parent resets the form),
  // sync internalValue so the input reflects the new value.
  // We do NOT sync when our own onChange caused the parent update — that's a no-op
  // because internalValue already holds what the user typed.
  const prevControlledRef = React.useRef(controlledValue);
  React.useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== prevControlledRef.current) {
      prevControlledRef.current = controlledValue;
      setInternalValue(String(controlledValue));
    }
  }, [controlledValue]);

  // Always display what the user last typed, regardless of validation state.
  // This prevents the input from snapping back when onChange is blocked by a validation error.
  const displayValue = internalValue;

  /**
   * Validates the current value based on required, type, and custom validate function.
   */
  const runValidation = useCallback(
    (rawValue: string): string => {
      // Required validation
      if (required && rawValue.trim() === '') {
        return type === 'number'
          ? strings.numberRequired
          : strings.fieldRequired;
      }

      // Number-specific validation
      if (type === 'number' && rawValue.trim() !== '') {
        const num = Number(rawValue);
        if (isNaN(num)) {
          return strings.invalidNumber;
        }
        if (min !== undefined && num < min) {
          return strings.valueMustBeAtLeast.replace('{0}', String(min));
        }
        if (max !== undefined && num > max) {
          return strings.valueMustBeAtMost.replace('{0}', String(max));
        }
      }

      // Custom validation
      if (validate) {
        const parsed = type === 'number' && rawValue.trim() !== '' ? Number(rawValue) : rawValue;
        return validate(parsed);
      }

      return '';
    },
    [required, type, validate, min, max, strings]
  );

  /**
   * Handles input changes. For number type, blocks non-numeric characters.
   */
  const handleChange = useCallback(
    (_event: React.ChangeEvent<HTMLInputElement>, data: InputOnChangeData): void => {
      const raw = data.value;

      // For number type, only allow digits, decimal point, minus sign, and empty string
      if (type === 'number' && raw !== '') {
        // Allow intermediate states like "-", ".", "-." while typing
        if (!/^-?\d*\.?\d*$/.test(raw)) {
          return; // Block non-numeric characters
        }
      }

      // Always track the raw value so the user can type freely (including invalid input).
      // onChange is still only called for valid values; this only affects what is displayed.
      setInternalValue(raw);

      // Run validation
      const validationError = runValidation(raw);
      setError(validationError);

      // Raw reporting fires for every change, valid or not, so consumers can
      // track invalid intermediate input (dirty state, live previews).
      if (onChangeRaw) {
        onChangeRaw(raw);
      }

      // Call onChange if valid
      if (!validationError && onChange) {
        const outputValue = type === 'number' && raw.trim() !== '' ? Number(raw) : raw;
        onChange(outputValue);
      }
    },
    [type, runValidation, onChange, onChangeRaw]
  );

  /**
   * Handle blur to run validation when field loses focus
   */
  const handleBlur = useCallback(() => {
    const validationError = runValidation(displayValue);
    setError(validationError);
  }, [runValidation, displayValue]);

  // Memoize the validation state
  const validationState = useMemo(() => {
    if (error) return 'error';
    if (messageType === 'warning') return 'warning';
    if (messageType === 'info') return 'success';
    return 'none';
  }, [error, messageType]);

  // Use the custom message if provided, otherwise use the validation error
  const validationMessage = useMemo(() => error || message, [error, message]);

  const getValidationIcon = useCallback(() => {
    switch (validationState) {
      case 'error':
        return <ErrorCircle12Filled />;
      case 'warning':
        return <Warning12Filled />;
      case 'success':
        return <CheckmarkCircle12Filled />;
      default:
        return null;
    }
  }, [validationState]);

  // Apply circular styles when shape is 'circular'
  const inputClassName = shape === 'circular' ? styles.inputRoot : undefined;

  return (
    <Field
      label={label}
      required={required}
      validationMessage={validationMessage}
      validationMessageIcon={getValidationIcon()}
      size={size}
      hint={hint}
      validationState={validationState}
    >
      <Input
        value={displayValue}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        readOnly={readOnly}
        type={type === 'number' ? 'text' : 'text'} // Use 'text' for both — we handle number filtering manually
        inputMode={type === 'number' ? 'decimal' : 'text'}
        step={type === 'number' ? step : undefined}
        className={inputClassName}
        contentBefore={contentBefore}
        contentAfter={contentAfter}
      />
    </Field>
  );
};
