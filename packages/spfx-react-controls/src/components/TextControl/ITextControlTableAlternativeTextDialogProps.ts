import type { Editor } from '@tiptap/core';

export interface TextControlTableAlternativeTextDialogProps {
  editor: Editor;
  open: boolean;
  value: string;
  onClose: () => void;
}
