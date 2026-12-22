import type * as React from 'react';
import type { TextControlTableCellHorizontalAlignment, TextControlTableCellVerticalAlignment } from './TextControl.types';

export interface CellAlignmentOption {
  horizontal: TextControlTableCellHorizontalAlignment;
  vertical: TextControlTableCellVerticalAlignment;
  label: string;
  icon: React.ReactElement;
}
