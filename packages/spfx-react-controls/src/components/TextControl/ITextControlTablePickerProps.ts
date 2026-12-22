import type { Editor } from '@tiptap/core';
import type { TextControlTableBorderStyle } from './TextControl.types';

export interface TextControlTablePickerProps {
  editor: Editor;
  disabled?: boolean;
  maxRows?: number;
  maxColumns?: number;
  defaultBorderStyle?: TextControlTableBorderStyle;
}
