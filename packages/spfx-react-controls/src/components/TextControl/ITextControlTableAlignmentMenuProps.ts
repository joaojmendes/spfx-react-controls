import type { Editor } from '@tiptap/core';
import type { TextControlTableAlignment } from './TextControl.types';

export interface TextControlTableAlignmentMenuProps {
  editor: Editor;
  value: TextControlTableAlignment;
}
