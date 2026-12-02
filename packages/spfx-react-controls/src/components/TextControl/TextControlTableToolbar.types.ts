import type * as React from 'react';
import type { Editor } from '@tiptap/core';
import type {
  TextControlTableAccent,
  TextControlTableAlignment,
  TextControlTableBorderColor,
  TextControlTableBorderLineStyle,
  TextControlTableBorderStyle,
  TextControlTableBorderWeight,
  TextControlTableCellFill,
  TextControlTableCellHorizontalAlignment,
  TextControlTableCellVerticalAlignment,
  TextControlTableStyle,
} from './TextControl.types';

export interface TextControlTableToolbarProps {
  editor: Editor;
  className?: string;
  style?: React.CSSProperties;
  toolbarContent?: React.ReactNode;
}

export interface TextControlTableToolbarState {
  active: boolean;
  style: TextControlTableStyle;
  accent: TextControlTableAccent;
  borderStyle: TextControlTableBorderStyle;
  borderWeight: TextControlTableBorderWeight;
  borderLineStyle: TextControlTableBorderLineStyle;
  borderColor: TextControlTableBorderColor;
  alignment: TextControlTableAlignment;
  alternativeText: string;
  cellHorizontalAlignment: TextControlTableCellHorizontalAlignment;
  cellVerticalAlignment: TextControlTableCellVerticalAlignment;
  cellFill: TextControlTableCellFill;
  firstRowHeader: boolean;
  firstColumnHeader: boolean;
  canMergeCells: boolean;
  canSplitCellHorizontally: boolean;
  canSplitCellVertically: boolean;
}
