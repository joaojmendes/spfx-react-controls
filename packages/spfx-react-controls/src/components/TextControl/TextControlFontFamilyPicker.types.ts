import type { Editor } from '@tiptap/core';
import type { TextControlProps } from './TextControl.types';

/** Props of `TextControlFontFamilyPicker`. */
export interface TextControlFontFamilyPickerProps {
  editor: Editor;
  /**
   * Font family of the current selection (explicit font-family mark).
   * Empty when the selection has no explicit font or is mixed.
   */
  value?: string;
  /** `true` when the selection contains more than one font family. */
  mixed?: boolean;
  /** Host-provided fonts, see `TextControlProps.fontFamilies`. */
  fontFamilies?: TextControlProps['fontFamilies'];
}