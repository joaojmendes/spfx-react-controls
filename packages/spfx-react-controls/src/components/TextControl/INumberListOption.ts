import type * as React from 'react';
import type { TextControlNumberListStyle } from './TextControl.types';

export interface NumberListOption {
  value: TextControlNumberListStyle;
  label: string;
  icon: React.ReactElement;
}
