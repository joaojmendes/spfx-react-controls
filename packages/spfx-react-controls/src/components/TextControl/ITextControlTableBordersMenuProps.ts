import type { Editor } from '@tiptap/core';
import type { TextControlTableBorderColor, TextControlTableBorderLineStyle, TextControlTableBorderStyle, TextControlTableBorderWeight } from './TextControl.types';

export interface TextControlTableBordersMenuProps {
  editor: Editor;
  value: TextControlTableBorderStyle;
  weight: TextControlTableBorderWeight;
  lineStyle: TextControlTableBorderLineStyle;
  color: TextControlTableBorderColor;
}
