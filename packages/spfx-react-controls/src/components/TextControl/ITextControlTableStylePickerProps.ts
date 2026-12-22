import type { Editor } from '@tiptap/core';
import type { TextControlTableStyle } from './TextControl.types';

export interface TextControlTableStylePickerProps {
  editor: Editor;
  value: TextControlTableStyle;
}
