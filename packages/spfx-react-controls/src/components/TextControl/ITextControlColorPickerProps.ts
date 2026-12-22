import type { Editor } from '@tiptap/core';

export interface TextControlColorPickerProps {
  editor: Editor;
  mode: "font" | "highlight";
  selectedColor: string | null;
}
