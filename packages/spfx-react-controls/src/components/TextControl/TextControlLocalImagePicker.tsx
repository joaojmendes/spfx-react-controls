import * as React from 'react';
import type { TextControlImagePickerResult } from './TextControlImagePicker.types';
import { TextControlImagePickerTrigger } from './TextControlImagePickerTrigger';
import { useTextControlStyles } from './useTextControlStyles';

export interface TextControlLocalImagePickerProps {
  accept: string;
  disabled: boolean;
  onPick: (result: TextControlImagePickerResult) => void;
}

export const TextControlLocalImagePicker: React.FC<TextControlLocalImagePickerProps> = ({
  accept,
  disabled,
  onPick,
}) => {
  const styles = useTextControlStyles();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || disabled) return;
    onPick({ kind: 'file', file });
  };

  return (
    <>
      <input
        ref={inputRef}
        className={styles.imageInput}
        data-text-control-local-image-picker=""
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        tabIndex={-1}
        aria-hidden="true"
      />
      <TextControlImagePickerTrigger
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      />
    </>
  );
};

TextControlLocalImagePicker.displayName = 'TextControlLocalImagePicker';
