import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/core';
import {
  getCurrentAlignment,
  getCurrentBlockStyle,
  getCurrentBulletListStyle,
  getCurrentFontSize,
  getCurrentNumberListStart,
  getCurrentNumberListStyle,
  getTextControlFontFamilyState,
} from './textControlHelpers';
import type {
  TextControlAlignment,
  TextControlBlockStyle,
  TextControlBulletListStyle,
  TextControlNumberListStyle,
} from './TextControl.types';

export interface TextControlToolbarState {
  tableActive: boolean;
  alignment: TextControlAlignment;
  blockStyle: TextControlBlockStyle;
  /**
   * Font family mark of the current selection. Empty when the selection has
   * no explicit font family; `''` plus `fontFamilyMixed: true` when the
   * selection contains more than one family.
   */
  fontFamily: string;
  fontFamilyMixed: boolean;
  fontSize: string;
  fontColor: string | null;
  highlightColor: string | null;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  link: boolean;
  bulletList: boolean;
  bulletListStyle: TextControlBulletListStyle;
  orderedList: boolean;
  numberListStyle: TextControlNumberListStyle;
  numberListStart: number;
}

export const useTextControlToolbarState = (editor: Editor): TextControlToolbarState => useEditorState({
  editor,
  selector: ({ editor: currentEditor }): TextControlToolbarState => {
    const textStyle = currentEditor.getAttributes('textStyle');
    const highlight = currentEditor.getAttributes('highlight');
    const fontFamilyState = getTextControlFontFamilyState(currentEditor);

    return {
      tableActive: currentEditor.isActive('table'),
      alignment: getCurrentAlignment(currentEditor),
      blockStyle: getCurrentBlockStyle(currentEditor),
      fontFamily: fontFamilyState.fontFamily,
      fontFamilyMixed: fontFamilyState.mixed,
      fontSize: getCurrentFontSize(currentEditor),
      fontColor: typeof textStyle.color === 'string' ? textStyle.color : null,
      highlightColor: typeof highlight.color === 'string' ? highlight.color : null,
      bold: currentEditor.isActive('bold'),
      italic: currentEditor.isActive('italic'),
      underline: currentEditor.isActive('underline'),
      strike: currentEditor.isActive('strike'),
      link: currentEditor.isActive('link'),
      bulletList: currentEditor.isActive('bulletList'),
      bulletListStyle: getCurrentBulletListStyle(currentEditor),
      orderedList: currentEditor.isActive('orderedList'),
      numberListStyle: getCurrentNumberListStyle(currentEditor),
      numberListStart: getCurrentNumberListStart(currentEditor),
    };
  },
});
