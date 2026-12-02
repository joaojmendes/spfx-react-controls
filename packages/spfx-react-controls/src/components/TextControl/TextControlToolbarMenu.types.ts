import type { Editor } from '@tiptap/core';
import type {
  TextControlAlignment,
  TextControlBulletListStyle,
  TextControlNumberListStyle,
} from './TextControl.types';

export interface TextControlAlignmentMenuProps {
  editor: Editor;
  alignment: TextControlAlignment;
}

export interface TextControlBulletListMenuProps {
  editor: Editor;
  active: boolean;
  selectedStyle: TextControlBulletListStyle;
}

export interface TextControlNumberListMenuProps {
  editor: Editor;
  active: boolean;
  selectedStyle: TextControlNumberListStyle;
  start: number;
}

export interface TextControlStartListAtDialogProps {
  open: boolean;
  initialValue: number;
  onApply: (value: number) => void;
  onOpenChange: (open: boolean) => void;
}
