import type * as React from 'react';

export interface TextControlImagePickerTriggerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'disabled'
> {
  disabled: boolean;
}
