import type * as React from 'react';
import type { TextControlTableAlignment } from './TextControl.types';

export interface TableAlignmentOption {
  value: TextControlTableAlignment;
  label: string;
  icon: React.ReactElement;
}
