import type { Editor } from '@tiptap/core';
import type { TextControlBlockStyle } from './TextControl.types';

export interface TextControlBlockStylePickerProps {
  editor: Editor;
  value: TextControlBlockStyle;
}
