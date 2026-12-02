import React, { useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';

import type { IOTPFieldProps } from './IOTPFieldProps';
import { useOTPField } from './useOTPField';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';
import { useOTPFieldStyles } from './useOTPFieldStyles';

/**
 * One-time-password input — renders a group of single-character inputs
 * with automatic focus management, paste support, and keyboard navigation.
 */
export const OTPField: React.FC<IOTPFieldProps> = React.memo(
  ({
    length,
    value: controlledValue,
    defaultValue,
    onChange,
    onComplete,
    validationType = 'numeric',
    sanitizeValue,
    mask = false,
    autoComplete = 'one-time-code',
    disabled = false,
    readOnly = false,
    label,
    message,
    messageType,
    required = false,
    size = 'medium',
    gap = 8,
    separatorAfter,
    separator = '–',
    placeholder = '',
    className,
    style,
  }) => {
    const styles = useOTPFieldStyles(gap);
    const commonStrings = useCommonStrings();

  const {
      value: internalValue,
      focusedIndex,
      inputRefs,
      inputMode,
      handleChange,
      handleKeyDown,
      handlePaste,
      handleFocus,
      handleBlur,
  } = useOTPField({
      length,
      value: controlledValue,
      defaultValue,
      validationType,
      sanitizeValue,
      onChange,
      onComplete,
      disabled,
      readOnly,
    });

    const separatorSet = useMemo(
      () => new Set(separatorAfter ?? []),
      [separatorAfter],
    );

    const sizeClass =
      size === 'small'
        ? styles.inputSmall
        : size === 'large'
          ? styles.inputLarge
          : styles.inputMedium;

    const messageClass = messageType
      ? styles[
          `message${messageType.charAt(0).toUpperCase()}${messageType.slice(1)}` as keyof typeof styles
        ]
      : styles.messageInfo;

    const validationInputClass = messageType === 'error'
      ? styles.inputError
      : messageType === 'success'
        ? styles.inputSuccess
        : messageType === 'warning'
          ? styles.inputWarning
          : undefined;

    const slots = useMemo(() => {
      const items: React.ReactNode[] = [];

      for (let i = 0; i < length; i++) {
        const charValue = internalValue[i] ?? '';
        const isFocused = focusedIndex === i;
        const isFilled = charValue !== '';

        items.push(
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type={mask ? 'password' : 'text'}
            inputMode={inputMode}
            autoComplete={i === 0 ? autoComplete : 'off'}
            autoCorrect="off"
            spellCheck={false}
            maxLength={i === 0 ? length : 1}
            tabIndex={i === 0 || isFocused ? 0 : -1}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            placeholder={placeholder}
            aria-label={`Digit ${i + 1} of ${length}`}
            value={charValue}
            className={mergeClasses(
              styles.input,
              sizeClass,
              isFilled && styles.inputFilled,
              isFocused && styles.inputActive,
              disabled && styles.inputDisabled,
              validationInputClass,
            )}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={(e) => handlePaste(i, e)}
            onFocus={() => handleFocus(i)}
            onBlur={handleBlur}
          />,
        );

        if (separatorSet.has(i)) {
          items.push(
            <span key={`sep-${i}`} className={styles.separator} aria-hidden>
              {separator}
            </span>,
          );
        }
      }

      return items;
    }, [
      length,
      internalValue,
      focusedIndex,
      mask,
      inputMode,
      autoComplete,
      disabled,
      readOnly,
      required,
      placeholder,
      styles,
      sizeClass,
      validationInputClass,
      separatorSet,
      separator,
      handleChange,
      handleKeyDown,
      handlePaste,
      handleFocus,
      handleBlur,
      inputRefs,
    ]);

    return (
      <div
        className={mergeClasses(styles.root, className)}
        style={style}
        role="group"
        aria-label={label ?? commonStrings.oneTimePassword}
      >
        {label && (
          <label className={styles.label}>
            {label}
            {required && <span aria-hidden> *</span>}
          </label>
        )}

        <div className={styles.inputGroup}>{slots}</div>

        {message && (
          <span className={mergeClasses(styles.message, messageClass)} role="status">
            {message}
          </span>
        )}
      </div>
    );
  },
);

OTPField.displayName = 'OTPField';
