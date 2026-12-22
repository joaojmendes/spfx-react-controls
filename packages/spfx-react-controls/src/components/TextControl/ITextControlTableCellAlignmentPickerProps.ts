import type { Editor } from '@tiptap/core';
import type { TextControlTableCellHorizontalAlignment, TextControlTableCellVerticalAlignment } from './TextControl.types';

export interface TextControlTableCellAlignmentPickerProps {
  editor: Editor;
  horizontal: TextControlTableCellHorizontalAlignment;
  vertical: TextControlTableCellVerticalAlignment;
}
