import type { Editor } from '@tiptap/core';
import type { TextControlLinkOptions } from './TextControl.types';

export interface TextControlLinkDialogProps {
  open: boolean;
  editor: Editor;
  options?: TextControlLinkOptions;
  onClose: () => void;
}
