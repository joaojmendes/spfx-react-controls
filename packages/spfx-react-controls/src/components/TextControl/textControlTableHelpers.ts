import type { Editor } from '@tiptap/core';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';
import { CellSelection, selectedRect, selectionCell } from '@tiptap/pm/tables';
import { tokens } from '@fluentui/react-components';
import type {
  TextControlTableAccent,
  TextControlTableAlignment,
  TextControlTableBorderColor,
  TextControlTableBorderLineStyle,
  TextControlTableBorderStyle,
  TextControlTableBorderWeight,
  TextControlTableCellFill,
  TextControlTableCellHorizontalAlignment,
  TextControlTableCellVerticalAlignment,
  TextControlTableStyle,
} from './TextControl.types';

export const DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE: TextControlTableBorderStyle = 'bordered';
export const DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT: TextControlTableBorderWeight = 'thin';
export const DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE: TextControlTableBorderLineStyle = 'solid';
export const DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR: TextControlTableBorderColor = 'neutral';
export const DEFAULT_TEXT_CONTROL_TABLE_STYLE: TextControlTableStyle = 'plain';
export const DEFAULT_TEXT_CONTROL_TABLE_ACCENT: TextControlTableAccent = 'brand';
export const DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT: TextControlTableAlignment = 'left';
export const DEFAULT_TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENT: TextControlTableCellHorizontalAlignment = 'left';
export const DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT: TextControlTableCellVerticalAlignment = 'top';
export const DEFAULT_TEXT_CONTROL_CELL_FILL: TextControlTableCellFill = 'none';

const TEXT_CONTROL_TABLE_STYLES: readonly TextControlTableStyle[] = [
  'plain',
  'subtle-header',
  'header',
  'alternating-rows',
  'column-header',
];
const TEXT_CONTROL_TABLE_BORDER_STYLES: readonly TextControlTableBorderStyle[] = [
  'bordered',
  'top',
  'bottom',
  'left',
  'right',
  'outside',
  'inside',
  'horizontal',
  'vertical',
  'borderless',
];
const TEXT_CONTROL_TABLE_BORDER_WEIGHTS: readonly TextControlTableBorderWeight[] = [
  'thin',
  'medium',
  'thick',
];
const TEXT_CONTROL_TABLE_BORDER_LINE_STYLES: readonly TextControlTableBorderLineStyle[] = [
  'solid',
  'dashed',
  'dotted',
  'double',
];
const TEXT_CONTROL_TABLE_ACCENTS: readonly TextControlTableAccent[] = [
  'brand',
  'neutral',
  'red',
  'green',
  'purple',
  'orange',
];
const TEXT_CONTROL_TABLE_ALIGNMENTS: readonly TextControlTableAlignment[] = ['left', 'center', 'right'];
const TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENTS: readonly TextControlTableCellHorizontalAlignment[] = ['left', 'center', 'right'];
const TEXT_CONTROL_CELL_VERTICAL_ALIGNMENTS: readonly TextControlTableCellVerticalAlignment[] = ['top', 'middle', 'bottom'];
const TEXT_CONTROL_CSS_COLOR_PATTERN = /^(?:#[\da-f]{3,8}|(?:rgb|rgba|hsl|hsla)\([\d\s.,%+\-/]+\)|var\(--[\w-]+\))$/i;
const TEXT_CONTROL_LEGACY_CELL_FILL_COLORS: Record<TextControlTableAccent, string> = {
  brand: tokens.colorBrandBackground,
  neutral: tokens.colorNeutralBackground3,
  red: tokens.colorPaletteRedBackground3,
  green: tokens.colorPaletteGreenBackground3,
  purple: tokens.colorPaletteBerryBackground3,
  orange: tokens.colorPaletteMarigoldBackground3,
};

export interface InsertTextControlTableOptions {
  rows: number;
  columns: number;
  borderStyle?: TextControlTableBorderStyle;
}

export interface TextControlTableContext {
  node: ProseMirrorNode;
  position: number;
}

interface TextControlCellFillElement {
  getAttribute: (name: string) => string | null;
  style: Pick<CSSStyleDeclaration, 'backgroundColor'>;
}

export const normalizeTextControlTableBorderStyle = (
  value: unknown,
): TextControlTableBorderStyle => {
  if (value === 'all') return 'bordered';
  if (value === 'none') return 'borderless';
  return TEXT_CONTROL_TABLE_BORDER_STYLES.includes(value as TextControlTableBorderStyle)
    ? value as TextControlTableBorderStyle
    : DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE;
};

export const normalizeTextControlTableBorderWeight = (
  value: unknown,
): TextControlTableBorderWeight => (
  TEXT_CONTROL_TABLE_BORDER_WEIGHTS.includes(value as TextControlTableBorderWeight)
    ? value as TextControlTableBorderWeight
    : DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT
);

export const normalizeTextControlTableBorderLineStyle = (
  value: unknown,
): TextControlTableBorderLineStyle => (
  TEXT_CONTROL_TABLE_BORDER_LINE_STYLES.includes(value as TextControlTableBorderLineStyle)
    ? value as TextControlTableBorderLineStyle
    : DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE
);

export const normalizeTextControlTableBorderColor = (
  value: unknown,
): TextControlTableBorderColor => (
  TEXT_CONTROL_TABLE_ACCENTS.includes(value as TextControlTableBorderColor)
    ? value as TextControlTableBorderColor
    : DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR
);

export const normalizeTextControlTableStyle = (value: unknown): TextControlTableStyle => (
  TEXT_CONTROL_TABLE_STYLES.includes(value as TextControlTableStyle)
    ? value as TextControlTableStyle
    : DEFAULT_TEXT_CONTROL_TABLE_STYLE
);

export const normalizeTextControlTableAccent = (value: unknown): TextControlTableAccent => (
  TEXT_CONTROL_TABLE_ACCENTS.includes(value as TextControlTableAccent)
    ? value as TextControlTableAccent
    : DEFAULT_TEXT_CONTROL_TABLE_ACCENT
);

export const normalizeTextControlTableAlignment = (value: unknown): TextControlTableAlignment => (
  TEXT_CONTROL_TABLE_ALIGNMENTS.includes(value as TextControlTableAlignment)
    ? value as TextControlTableAlignment
    : DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT
);

export const normalizeTextControlCellHorizontalAlignment = (
  value: unknown,
): TextControlTableCellHorizontalAlignment => (
  TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENTS.includes(value as TextControlTableCellHorizontalAlignment)
    ? value as TextControlTableCellHorizontalAlignment
    : DEFAULT_TEXT_CONTROL_CELL_HORIZONTAL_ALIGNMENT
);

export const normalizeTextControlCellVerticalAlignment = (
  value: unknown,
): TextControlTableCellVerticalAlignment => (
  TEXT_CONTROL_CELL_VERTICAL_ALIGNMENTS.includes(value as TextControlTableCellVerticalAlignment)
    ? value as TextControlTableCellVerticalAlignment
    : DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT
);

export const normalizeTextControlCellFill = (value: unknown): TextControlTableCellFill => {
  if (value === 'none' || TEXT_CONTROL_TABLE_ACCENTS.includes(value as TextControlTableAccent)) {
    return value as TextControlTableCellFill;
  }
  if (typeof value === 'string' && TEXT_CONTROL_CSS_COLOR_PATTERN.test(value.trim())) {
    return value.trim() as TextControlTableCellFill;
  }
  return DEFAULT_TEXT_CONTROL_CELL_FILL;
};

export const getTextControlCellFillColor = (value: unknown): string | null => {
  const fill = normalizeTextControlCellFill(value);
  if (fill === DEFAULT_TEXT_CONTROL_CELL_FILL) return null;
  return TEXT_CONTROL_TABLE_ACCENTS.includes(fill as TextControlTableAccent)
    ? TEXT_CONTROL_LEGACY_CELL_FILL_COLORS[fill as TextControlTableAccent]
    : fill;
};

export const parseTextControlCellFill = (
  element: TextControlCellFillElement,
): TextControlTableCellFill => normalizeTextControlCellFill(
  element.getAttribute('data-cell-fill') ?? element.style.backgroundColor,
);

export const renderTextControlCellFill = (
  value: unknown,
): Record<string, string> => {
  const fill = normalizeTextControlCellFill(value);
  const color = getTextControlCellFillColor(fill);
  return {
    'data-cell-fill': fill,
    ...(color ? { style: `background-color: ${color}` } : {}),
  };
};

export const parseTextControlTableBorderStyle = (
  element: Pick<HTMLElement, 'getAttribute'>,
): TextControlTableBorderStyle => normalizeTextControlTableBorderStyle(
  element.getAttribute('data-border-style'),
);

export const renderTextControlTableBorderStyle = (
  value: unknown,
): Record<'data-border-style', TextControlTableBorderStyle> => ({
  'data-border-style': normalizeTextControlTableBorderStyle(value),
});

export const getTextControlTableContext = (editor: Editor): TextControlTableContext | null => {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === 'table') {
      return { node, position: $from.before(depth) };
    }
  }
  return null;
};

export const isTextControlFirstRowHeader = (editor: Editor): boolean => {
  const firstRow = getTextControlTableContext(editor)?.node.firstChild;
  if (!firstRow || firstRow.childCount === 0) return false;
  return Array.from({ length: firstRow.childCount }, (_, index) => firstRow.child(index))
    .every((cell) => cell.type.name === 'tableHeader');
};

export const isTextControlFirstColumnHeader = (editor: Editor): boolean => {
  const table = getTextControlTableContext(editor)?.node;
  if (!table || table.childCount === 0) return false;
  return Array.from({ length: table.childCount }, (_, index) => table.child(index))
    .every((row) => row.firstChild?.type.name === 'tableHeader');
};

export const updateTextControlTableAttributes = (
  editor: Editor,
  attributes: Record<string, unknown>,
): boolean => editor.chain().focus().updateAttributes('table', attributes).run();

export const applyTextControlTableStyle = (
  editor: Editor,
  style: TextControlTableStyle,
): boolean => updateTextControlTableAttributes(editor, { tableStyle: style });

export const applyTextControlTableAccent = (
  editor: Editor,
  accent: TextControlTableAccent,
): boolean => updateTextControlTableAttributes(editor, { tableAccent: accent });

export const applyTextControlTableBorderStyle = (
  editor: Editor,
  borderStyle: TextControlTableBorderStyle,
): boolean => updateTextControlTableAttributes(editor, { borderStyle });

export const applyTextControlTableBorderWeight = (
  editor: Editor,
  borderWeight: TextControlTableBorderWeight,
): boolean => updateTextControlTableAttributes(editor, { borderWeight });

export const applyTextControlTableBorderLineStyle = (
  editor: Editor,
  borderLineStyle: TextControlTableBorderLineStyle,
): boolean => updateTextControlTableAttributes(editor, { borderLineStyle });

export const applyTextControlTableBorderColor = (
  editor: Editor,
  borderColor: TextControlTableBorderColor,
): boolean => updateTextControlTableAttributes(editor, { borderColor });

export const resetTextControlTableBorders = (editor: Editor): boolean => (
  updateTextControlTableAttributes(editor, {
    borderStyle: DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
    borderWeight: DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
    borderLineStyle: DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
    borderColor: DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
  })
);

export const applyTextControlTableAlignment = (
  editor: Editor,
  tableAlignment: TextControlTableAlignment,
): boolean => updateTextControlTableAttributes(editor, { tableAlignment });

export const applyTextControlTableAlternativeText = (
  editor: Editor,
  alternativeText: string,
): boolean => updateTextControlTableAttributes(editor, {
  alternativeText: alternativeText.trim() || null,
});

export const applyTextControlCellAlignment = (
  editor: Editor,
  horizontal: TextControlTableCellHorizontalAlignment,
  vertical: TextControlTableCellVerticalAlignment,
): boolean => {
  const cellNodeName = editor.isActive('tableHeader') ? 'tableHeader' : 'tableCell';
  const currentAttributes = editor.getAttributes(cellNodeName);
  editor.commands.focus();
  const horizontalApplied = editor.commands.setCellAttribute('align', horizontal);
  const verticalApplied = editor.commands.setCellAttribute('verticalAlign', vertical);

  return horizontalApplied
    || verticalApplied
    || (
      normalizeTextControlCellHorizontalAlignment(currentAttributes.align) === horizontal
      && normalizeTextControlCellVerticalAlignment(currentAttributes.verticalAlign) === vertical
    );
};

export const applyTextControlCellFill = (
  editor: Editor,
  fill: TextControlTableCellFill,
): boolean => {
  const cellNodeName = editor.isActive('tableHeader') ? 'tableHeader' : 'tableCell';
  const currentFill = normalizeTextControlCellFill(editor.getAttributes(cellNodeName).cellFill);
  const applied = editor.chain().focus().setCellAttribute('cellFill', fill).run();
  return applied || currentFill === fill;
};

export const insertTextControlTableRow = (
  editor: Editor,
  placement: 'before' | 'after',
): boolean => (
  placement === 'before'
    ? editor.chain().focus().addRowBefore().run()
    : editor.chain().focus().addRowAfter().run()
);

export const insertTextControlTableColumn = (
  editor: Editor,
  placement: 'before' | 'after',
): boolean => (
  placement === 'before'
    ? editor.chain().focus().addColumnBefore().run()
    : editor.chain().focus().addColumnAfter().run()
);

export const deleteTextControlTablePart = (
  editor: Editor,
  target: 'row' | 'column' | 'table',
): boolean => {
  if (target === 'row') return editor.chain().focus().deleteRow().run();
  if (target === 'column') return editor.chain().focus().deleteColumn().run();
  return editor.chain().focus().deleteTable().run();
};

export const mergeTextControlTableCells = (editor: Editor): boolean => (
  editor.chain().focus().mergeCells().run()
);

export const toggleTextControlTableHeader = (
  editor: Editor,
  target: 'row' | 'column',
): boolean => (
  target === 'row'
    ? editor.chain().focus().toggleHeaderRow().run()
    : editor.chain().focus().toggleHeaderColumn().run()
);

export const splitTextControlTableCell = (
  editor: Editor,
  direction: 'horizontal' | 'vertical',
): boolean => {
  const didSplit = editor.commands.command(({ state, dispatch }) => {
    const selection = state.selection;
    if (selection instanceof CellSelection && selection.$anchorCell.pos !== selection.$headCell.pos) {
      return false;
    }

    const cellPosition = selectionCell(state);
    const cell = cellPosition.nodeAfter;
    if (!cell) return false;

    const columnSpan = typeof cell.attrs.colspan === 'number' ? cell.attrs.colspan : 1;
    const rowSpan = typeof cell.attrs.rowspan === 'number' ? cell.attrs.rowspan : 1;
    const splitCount = direction === 'horizontal' ? rowSpan : columnSpan;
    if (splitCount <= 1) return false;
    if (!dispatch) return true;

    const transaction = state.tr;
    const rectangle = selectedRect(state);
    const baseAttributes = {
      ...cell.attrs,
      ...(direction === 'horizontal' ? { rowspan: 1 } : { colspan: 1 }),
    };
    const columnWidths = Array.isArray(cell.attrs.colwidth) ? cell.attrs.colwidth : null;
    const firstAttributes = direction === 'vertical' && columnWidths
      ? { ...baseAttributes, colwidth: columnWidths[0] ? [columnWidths[0]] : null }
      : baseAttributes;
    let lastCellPosition: number | undefined;

    transaction.setNodeMarkup(cellPosition.pos, cell.type, firstAttributes);

    if (direction === 'vertical') {
      const insertPosition = cellPosition.pos + cell.nodeSize;
      for (let index = 1; index < columnSpan; index += 1) {
        const attributes = columnWidths
          ? { ...baseAttributes, colwidth: columnWidths[index] ? [columnWidths[index]] : null }
          : baseAttributes;
        lastCellPosition = transaction.mapping.map(insertPosition, 1);
        transaction.insert(lastCellPosition, cell.type.createAndFill(attributes) ?? cell.type.create(attributes));
      }
    } else {
      for (let row = rectangle.top + 1; row < rectangle.bottom; row += 1) {
        const insertPosition = rectangle.map.positionAt(row, rectangle.left, rectangle.table)
          + rectangle.tableStart;
        lastCellPosition = transaction.mapping.map(insertPosition, 1);
        transaction.insert(
          lastCellPosition,
          cell.type.createAndFill(baseAttributes) ?? cell.type.create(baseAttributes),
        );
      }
    }

    if (selection instanceof CellSelection) {
      transaction.setSelection(new CellSelection(
        transaction.doc.resolve(cellPosition.pos),
        lastCellPosition === undefined ? undefined : transaction.doc.resolve(lastCellPosition),
      ));
    }
    dispatch(transaction.scrollIntoView());
    return true;
  });
  return didSplit;
};

export const insertTextControlParagraphNextToTable = (
  editor: Editor,
  placement: 'before' | 'after',
): boolean => {
  const table = getTextControlTableContext(editor);
  const paragraph = editor.schema.nodes.paragraph?.createAndFill();
  if (!table || !paragraph) return false;

  const insertPosition = placement === 'before'
    ? table.position
    : table.position + table.node.nodeSize;
  const transaction = editor.state.tr.insert(insertPosition, paragraph);
  transaction.setSelection(TextSelection.near(transaction.doc.resolve(insertPosition + 1)));
  editor.view.dispatch(transaction.scrollIntoView());
  editor.view.focus();
  return true;
};

export const insertTextControlTable = (
  editor: Editor,
  { rows, columns, borderStyle }: InsertTextControlTableOptions,
): boolean => editor
  .chain()
  .focus()
  .insertTable({ rows, cols: columns, withHeaderRow: true })
  .updateAttributes('table', {
    borderStyle: normalizeTextControlTableBorderStyle(borderStyle),
  })
  .run();
