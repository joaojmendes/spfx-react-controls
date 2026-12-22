import type { Editor } from '@tiptap/core';

export interface TextControlTableAccessibilityMenuProps {
  editor: Editor;
  firstRowHeader: boolean;
  firstColumnHeader: boolean;
  onAlternativeText: () => void;
}
