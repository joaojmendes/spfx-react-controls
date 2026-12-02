import React, { useCallback, useState, useEffect } from 'react';
import { Input } from '@fluentui/react-components';
import { IColorPickerEditableInputProps } from './IColorPickerProps';
import { useColorPickerStyles } from './useColorPickerStyles';

const inputStyle: React.CSSProperties = { width: '100%', minWidth: 0, textAlign: 'center' };

export const ColorPickerEditableInput: React.FC<IColorPickerEditableInputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const [localValue, setLocalValue] = useState(String(value ?? ''));

  useEffect(() => {
    setLocalValue(String(value ?? ''));
  }, [value]);

  const handleChange = useCallback(
    (_: React.ChangeEvent<HTMLInputElement>, data: { value: string }) => {
      setLocalValue(data.value);
    },
    [],
  );

  const handleBlur = useCallback(() => {
    onChange?.(localValue);
  }, [localValue, onChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onChange?.(localValue);
      }
    },
    [localValue, onChange],
  );

  return (
    <div className={styles.editableInputContainer} style={style}>
      <Input
        size="small"
        value={localValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={className}
        aria-label={label}
        style={inputStyle}
      />
      {label && <span className={styles.editableInputLabel}>{label}</span>}
    </div>
  );
};
