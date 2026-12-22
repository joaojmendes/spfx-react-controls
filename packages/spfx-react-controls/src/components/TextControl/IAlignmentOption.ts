import type * as React from 'react';
import type { TextControlAlignment } from './TextControl.types';

export interface AlignmentOption {
  value: TextControlAlignment;
  label: string;
  icon: React.ReactElement;
}
