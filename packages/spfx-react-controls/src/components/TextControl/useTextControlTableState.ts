import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import type { TextControlTableToolbarState } from './TextControlTableToolbar.types';
import {
  DEFAULT_TEXT_CONTROL_CELL_FILL,
  DEFAULT_TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENT,
  DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT,
  DEFAULT_TEXT_CONTROL_TABLE_ACCENT,
  DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
  DEFAULT_TEXT_CONTROL_TABLE_STYLE,
  getTextControlTableContext,
  isTextControlFirstColumnHeader,
  isTextControlFirstRowHeader,
  normalizeTextControlCellFill,
  normalizeTextControlCellHorizontalAlignment,
  normalizeTextControlCellVerticalAlignment,
  normalizeTextControlTableAccent,
  normalizeTextControlTableAlignment,
  normalizeTextControlTableBorderColor,
  normalizeTextControlTableBorderLineStyle,
  normalizeTextControlTableBorderStyle,
  normalizeTextControlTableBorderWeight,
  normalizeTextControlTableStyle,
} from './textControlTableHelpers';

const INACTIVE_TABLE_STATE: TextControlTableToolbarState = {
  active: false,
  style: DEFAULT_TEXT_CONTROL_TABLE_STYLE,
  accent: DEFAULT_TEXT_CONTROL_TABLE_ACCENT,
  borderStyle: DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
  borderWeight: DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
  borderLineStyle: DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
  borderColor: DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
  alignment: DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT,
  alternativeText: '',
  cellHorizontalAlignment: DEFAULT_TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENT,
  cellVerticalAlignment: DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT,
  cellFill: DEFAULT_TEXT_CONTROL_CELL_FILL,
  firstRowHeader: false,
  firstColumnHeader: false,
  canMergeCells: false,
  canSplitCellHorizontally: false,
  canSplitCellVertically: false,
};

export const getTextControlTableToolbarState = (
  editor: Editor,
): TextControlTableToolbarState => {
  const table = getTextControlTableContext(editor);
  if (!table) return INACTIVE_TABLE_STATE;

  const cellNodeName = editor.isActive('tableHeader') ? 'tableHeader' : 'tableCell';
  const cellAttributes = editor.getAttributes(cellNodeName);
  const alternativeText = table.node.attrs.alternativeText;
  const canSplitCell = editor.can().splitCell();
  const columnSpan = typeof cellAttributes.colspan === 'number' ? cellAttributes.colspan : 1;
  const rowSpan = typeof cellAttributes.rowspan === 'number' ? cellAttributes.rowspan : 1;

  return {
    active: true,
    style: normalizeTextControlTableStyle(table.node.attrs.tableStyle),
    accent: normalizeTextControlTableAccent(table.node.attrs.tableAccent),
    borderStyle: normalizeTextControlTableBorderStyle(table.node.attrs.borderStyle),
    borderWeight: normalizeTextControlTableBorderWeight(table.node.attrs.borderWeight),
    borderLineStyle: normalizeTextControlTableBorderLineStyle(table.node.attrs.borderLineStyle),
    borderColor: normalizeTextControlTableBorderColor(table.node.attrs.borderColor),
    alignment: normalizeTextControlTableAlignment(table.node.attrs.tableAlignment),
    alternativeText: typeof alternativeText === 'string' ? alternativeText : '',
    cellHorizontalAlignment: normalizeTextControlCellHorizontalAlignment(cellAttributes.align),
    cellVerticalAlignment: normalizeTextControlCellVerticalAlignment(cellAttributes.verticalAlign),
    cellFill: normalizeTextControlCellFill(cellAttributes.cellFill),
    firstRowHeader: isTextControlFirstRowHeader(editor),
    firstColumnHeader: isTextControlFirstColumnHeader(editor),
    canMergeCells: editor.can().mergeCells(),
    canSplitCellHorizontally: canSplitCell && rowSpan > 1,
    canSplitCellVertically: canSplitCell && columnSpan > 1,
  };
};

export const useTextControlTableState = (
  editor: Editor,
): TextControlTableToolbarState => useEditorState({
  editor,
  selector: ({ editor: currentEditor }) => getTextControlTableToolbarState(currentEditor),
});
