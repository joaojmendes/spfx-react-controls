import * as React from 'react';
import type { Editor } from '@tiptap/core';
import { hsvaToRgbaString, type ColorResult } from '../ColorPicker';
import type { TextControlTableCellFill } from './TextControl.types';
import {
  applyTextControlCellFill,
  getTextControlCellFillColor,
  normalizeTextControlCellFill,
} from './textControlTableHelpers';

export type TextControlTableCellFillPickerView = 'palette' | 'custom';

export interface UseTextControlTableCellFillPickerResult {
  open: boolean;
  view: TextControlTableCellFillPickerView;
  customColor: string;
  currentColor: string | null;
  applyFill: (value: string) => void;
  handleCustomColorChange: (color: ColorResult) => void;
  handleOpenChange: (open: boolean) => void;
  showCustomColors: () => void;
  showPalette: () => void;
}

const DEFAULT_CUSTOM_CELL_FILL = '#000000';

export const useTextControlTableCellFillPicker = (
  editor: Editor,
  value: TextControlTableCellFill,
): UseTextControlTableCellFillPickerResult => {
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<TextControlTableCellFillPickerView>('palette');
  const [customColor, setCustomColor] = React.useState(DEFAULT_CUSTOM_CELL_FILL);
  const currentColor = getTextControlCellFillColor(value);

  const applyFill = React.useCallback((selectedValue: string): void => {
    applyTextControlCellFill(editor, normalizeTextControlCellFill(selectedValue));
    setOpen(false);
    setView('palette');
  }, [editor]);

  const handleOpenChange = React.useCallback((nextOpen: boolean): void => {
    setOpen(nextOpen);
    if (!nextOpen) return;
    setView('palette');
    setCustomColor(currentColor && !currentColor.startsWith('var(')
      ? currentColor
      : DEFAULT_CUSTOM_CELL_FILL);
  }, [currentColor]);

  const handleCustomColorChange = React.useCallback((color: ColorResult): void => {
    setCustomColor(hsvaToRgbaString(color.hsva));
  }, []);

  return {
    open,
    view,
    customColor,
    currentColor,
    applyFill,
    handleCustomColorChange,
    handleOpenChange,
    showCustomColors: () => setView('custom'),
    showPalette: () => setView('palette'),
  };
};
