import type * as React from 'react';
import type { TextControlTableBorderStyle } from './TextControl.types';

export interface TextControlTableBorderPresetOption {
  value: TextControlTableBorderStyle;
  label: string;
  icon: React.ReactElement;
}
