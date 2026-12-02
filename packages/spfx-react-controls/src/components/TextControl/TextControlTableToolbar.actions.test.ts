// @vitest-environment happy-dom

import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '../RichTextEditor/extensions';
import { describe, expect, it } from 'vitest';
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
import { TextControlAttributesExtension } from './textControlExtensions';
import { TextControlTableView } from './TextControlTableView';
import {
  applyTextControlCellAlignment,
  applyTextControlCellFill,
  applyTextControlTableAccent,
  applyTextControlTableAlignment,
  applyTextControlTableAlternativeText,
  applyTextControlTableBorderColor,
  applyTextControlTableBorderLineStyle,
  applyTextControlTableBorderStyle,
  applyTextControlTableBorderWeight,
  applyTextControlTableStyle,
  deleteTextControlTablePart,
  insertTextControlParagraphNextToTable,
  insertTextControlTableColumn,
  insertTextControlTableRow,
  mergeTextControlTableCells,
  resetTextControlTableBorders,
  toggleTextControlTableHeader,
} from './textControlTableHelpers';

const TABLE_STYLES: readonly TextControlTableStyle[] = [
  'plain',
  'subtle-header',
  'header',
  'alternating-rows',
  'column-header',
];
const TABLE_ACCENTS: readonly TextControlTableAccent[] = [
  'brand',
  'neutral',
  'red',
  'green',
  'purple',
  'orange',
];
const TABLE_BORDER_STYLES: readonly TextControlTableBorderStyle[] = [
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
const TABLE_BORDER_WEIGHTS: readonly TextControlTableBorderWeight[] = ['thin', 'medium', 'thick'];
const TABLE_BORDER_LINE_STYLES: readonly TextControlTableBorderLineStyle[] = [
  'solid',
  'dashed',
  'dotted',
  'double',
];
const TABLE_BORDER_COLORS: readonly TextControlTableBorderColor[] = [
  'neutral',
  'brand',
  'red',
  'green',
  'purple',
  'orange',
];
const TABLE_ALIGNMENTS: readonly TextControlTableAlignment[] = ['left', 'center', 'right'];
const CELL_FILLS: readonly TextControlTableCellFill[] = [
  'none',
  'brand',
  'neutral',
  'red',
  'green',
  'purple',
  'orange',
  'var(--colorBrandBackground)',
  'rgba(10, 20, 30, 0.5)',
];
const CELL_ALIGNMENTS: readonly [
  TextControlTableCellHorizontalAlignment,
  TextControlTableCellVerticalAlignment,
][] = [
  ['left', 'top'],
  ['center', 'top'],
  ['right', 'top'],
  ['left', 'middle'],
  ['center', 'middle'],
  ['right', 'middle'],
  ['left', 'bottom'],
  ['center', 'bottom'],
  ['right', 'bottom'],
];

const createParagraph = (text: string): Record<string, unknown> => ({
  type: 'paragraph',
  ...(text ? { content: [{ type: 'text', text }] } : {}),
});

const createTableDocument = (rows: readonly (readonly string[])[]): Record<string, unknown> => ({
  type: 'doc',
  content: [{
    type: 'table',
    content: rows.map((row) => ({
      type: 'tableRow',
      content: row.map((text) => ({
        type: 'tableCell',
        content: [createParagraph(text)],
      })),
    })),
  }],
});

const createTableEditor = (
  rows: readonly (readonly string[])[] = [['A1', 'A2'], ['B1', 'B2']],
): Editor => new Editor({
  element: document.createElement('div'),
  extensions: [
    StarterKit,
    TextControlAttributesExtension,
    TableKit.configure({ table: { resizable: true, View: TextControlTableView } }),
  ],
  content: createTableDocument(rows),
});

const getTable = (editor: Editor) => {
  const table = editor.state.doc.content.content.find((node) => node.type.name === 'table');
  if (!table) throw new Error('Table not found');
  return table;
};

const getRenderedTable = (editor: Editor): HTMLTableElement => {
  const table = editor.view.dom.querySelector<HTMLTableElement>('table');
  if (!table) throw new Error('Rendered table not found');
  return table;
};

const getRenderedCell = (editor: Editor): HTMLTableCellElement => {
  const cell = getRenderedTable(editor).querySelector<HTMLTableCellElement>('td, th');
  if (!cell) throw new Error('Rendered table cell not found');
  return cell;
};

const getCellPositions = (editor: Editor): number[] => {
  const positions: number[] = [];
  editor.state.doc.descendants((node, position) => {
    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') positions.push(position);
    return true;
  });
  return positions;
};

const placeCursorInCell = (editor: Editor, cellIndex = 0): void => {
  const position = getCellPositions(editor)[cellIndex];
  if (position === undefined) throw new Error(`Table cell ${cellIndex} not found`);
  editor.commands.setTextSelection(position + 2);
};

const getRowText = (editor: Editor): string[] => (
  Array.from({ length: getTable(editor).childCount }, (_, index) => getTable(editor).child(index).textContent)
);

const getCellText = (editor: Editor): string[][] => {
  const table = getTable(editor);
  return Array.from({ length: table.childCount }, (_, rowIndex) => {
    const row = table.child(rowIndex);
    return Array.from({ length: row.childCount }, (_, columnIndex) => row.child(columnIndex).textContent);
  });
};

describe('TextControl table-toolbar formatting actions', () => {
  it.each(TABLE_STYLES)('applies the "%s" table style', (style) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableStyle(editor, style)).toBe(true);
    expect(getTable(editor).attrs.tableStyle).toBe(style);
    expect(editor.getHTML()).toContain(`data-table-style="${style}"`);
    expect(getRenderedTable(editor).dataset.tableStyle).toBe(style);
    editor.destroy();
  });

  it.each(TABLE_ACCENTS)('applies the "%s" table accent', (accent) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableAccent(editor, accent)).toBe(true);
    expect(getTable(editor).attrs.tableAccent).toBe(accent);
    expect(editor.getHTML()).toContain(`data-table-accent="${accent}"`);
    expect(getRenderedTable(editor).dataset.tableAccent).toBe(accent);
    editor.destroy();
  });

  it.each(TABLE_BORDER_STYLES)('applies the "%s" border mode', (borderStyle) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableBorderStyle(editor, borderStyle)).toBe(true);
    expect(getTable(editor).attrs.borderStyle).toBe(borderStyle);
    expect(editor.getHTML()).toContain(`data-border-style="${borderStyle}"`);
    expect(getRenderedTable(editor).dataset.borderStyle).toBe(borderStyle);
    editor.destroy();
  });

  it.each(TABLE_BORDER_WEIGHTS)('applies the "%s" border weight', (borderWeight) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableBorderWeight(editor, borderWeight)).toBe(true);
    expect(getTable(editor).attrs.borderWeight).toBe(borderWeight);
    expect(editor.getHTML()).toContain(`data-border-weight="${borderWeight}"`);
    expect(getRenderedTable(editor).dataset.borderWeight).toBe(borderWeight);
    editor.destroy();
  });

  it.each(TABLE_BORDER_LINE_STYLES)('applies the "%s" border line style', (borderLineStyle) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableBorderLineStyle(editor, borderLineStyle)).toBe(true);
    expect(getTable(editor).attrs.borderLineStyle).toBe(borderLineStyle);
    expect(editor.getHTML()).toContain(`data-border-line-style="${borderLineStyle}"`);
    expect(getRenderedTable(editor).dataset.borderLineStyle).toBe(borderLineStyle);
    editor.destroy();
  });

  it.each(TABLE_BORDER_COLORS)('applies the "%s" border color', (borderColor) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableBorderColor(editor, borderColor)).toBe(true);
    expect(getTable(editor).attrs.borderColor).toBe(borderColor);
    expect(editor.getHTML()).toContain(`data-border-color="${borderColor}"`);
    expect(getRenderedTable(editor).dataset.borderColor).toBe(borderColor);
    editor.destroy();
  });

  it('resets all border properties to their defaults', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    applyTextControlTableBorderStyle(editor, 'inside');
    applyTextControlTableBorderWeight(editor, 'thick');
    applyTextControlTableBorderLineStyle(editor, 'double');
    applyTextControlTableBorderColor(editor, 'brand');

    expect(resetTextControlTableBorders(editor)).toBe(true);
    expect(getTable(editor).attrs).toMatchObject({
      borderStyle: 'bordered',
      borderWeight: 'thin',
      borderLineStyle: 'solid',
      borderColor: 'neutral',
    });
    expect(getRenderedTable(editor).dataset).toMatchObject({
      borderStyle: 'bordered',
      borderWeight: 'thin',
      borderLineStyle: 'solid',
      borderColor: 'neutral',
    });
    editor.destroy();
  });

  it.each(TABLE_ALIGNMENTS)('applies the "%s" table alignment', (alignment) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableAlignment(editor, alignment)).toBe(true);
    expect(getTable(editor).attrs.tableAlignment).toBe(alignment);
    expect(editor.getHTML()).toContain(`data-table-alignment="${alignment}"`);
    expect(getRenderedTable(editor).dataset.tableAlignment).toBe(alignment);
    editor.destroy();
  });

  it.each(CELL_FILLS)('applies the "%s" cell fill', (fill) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlCellFill(editor, fill)).toBe(true);
    expect(editor.getAttributes('tableCell').cellFill).toBe(fill);
    expect(editor.getHTML()).toContain(`data-cell-fill="${fill}"`);
    expect(getRenderedCell(editor).dataset.cellFill).toBe(fill);
    if (fill === 'none') expect(getRenderedCell(editor).style.backgroundColor).toBe('');
    else expect(getRenderedCell(editor).getAttribute('style')).toContain('background-color:');
    editor.destroy();
  });

  it.each(CELL_ALIGNMENTS)(
    'applies the "%s/%s" cell alignment',
    (horizontal, vertical) => {
      const editor = createTableEditor();
      placeCursorInCell(editor);

      expect(applyTextControlCellAlignment(editor, horizontal, vertical)).toBe(true);
      expect(editor.getAttributes('tableCell')).toMatchObject({
        align: horizontal,
        verticalAlign: vertical,
      });
      expect(editor.getHTML()).toContain(`data-cell-vertical-align="${vertical}"`);
      expect(getRenderedCell(editor).dataset.cellVerticalAlign).toBe(vertical);
      expect(getRenderedCell(editor).style.textAlign).toBe(horizontal);
      editor.destroy();
    },
  );

  it('sets and removes table alternative text', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(applyTextControlTableAlternativeText(editor, '  Quarterly results  ')).toBe(true);
    expect(getTable(editor).attrs.alternativeText).toBe('Quarterly results');
    expect(editor.getHTML()).toContain('aria-label="Quarterly results"');
    expect(getRenderedTable(editor).getAttribute('aria-label')).toBe('Quarterly results');

    expect(applyTextControlTableAlternativeText(editor, '   ')).toBe(true);
    expect(getTable(editor).attrs.alternativeText).toBeNull();
    expect(editor.getHTML()).not.toContain('aria-label=');
    expect(getRenderedTable(editor).hasAttribute('aria-label')).toBe(false);
    editor.destroy();
  });
});

describe('TextControl table-toolbar structure actions', () => {
  it.each([
    ['before', ['A1A2', '', 'B1B2']],
    ['after', ['A1A2', 'B1B2', '']],
  ] as const)('inserts a row %s the selected row', (placement, expectedRows) => {
    const editor = createTableEditor();
    placeCursorInCell(editor, 2);

    expect(insertTextControlTableRow(editor, placement)).toBe(true);
    expect(getRowText(editor)).toEqual(expectedRows);
    editor.destroy();
  });

  it.each([
    ['before', [['A1', '', 'A2'], ['B1', '', 'B2']]],
    ['after', [['A1', 'A2', ''], ['B1', 'B2', '']]],
  ] as const)('inserts a column %s the selected column', (placement, expectedCells) => {
    const editor = createTableEditor();
    placeCursorInCell(editor, 1);

    expect(insertTextControlTableColumn(editor, placement)).toBe(true);
    expect(getCellText(editor)).toEqual(expectedCells);
    editor.destroy();
  });

  it('deletes the selected row', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor, 2);

    expect(deleteTextControlTablePart(editor, 'row')).toBe(true);
    expect(getRowText(editor)).toEqual(['A1A2']);
    editor.destroy();
  });

  it('deletes the selected column', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor, 1);

    expect(deleteTextControlTablePart(editor, 'column')).toBe(true);
    expect(getCellText(editor)).toEqual([['A1'], ['B1']]);
    editor.destroy();
  });

  it('deletes the table', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(deleteTextControlTablePart(editor, 'table')).toBe(true);
    expect(editor.state.doc.content.content.some((node) => node.type.name === 'table')).toBe(false);
    editor.destroy();
  });

  it.each([
    ['before', ['paragraph', 'table', 'paragraph']],
    ['after', ['table', 'paragraph', 'paragraph']],
  ] as const)('adds an empty paragraph %s the table', (placement, expectedNodeTypes) => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(insertTextControlParagraphNextToTable(editor, placement)).toBe(true);
    expect(editor.state.doc.content.content.map((node) => node.type.name)).toEqual(expectedNodeTypes);
    editor.destroy();
  });

  it('merges selected cells', () => {
    const editor = createTableEditor([['A1', 'A2']]);
    const [firstCell, secondCell] = getCellPositions(editor);
    if (firstCell === undefined || secondCell === undefined) throw new Error('Merge cells not found');
    editor.commands.setCellSelection({ anchorCell: firstCell, headCell: secondCell });

    expect(mergeTextControlTableCells(editor)).toBe(true);
    expect(getTable(editor).firstChild?.childCount).toBe(1);
    expect(getTable(editor).firstChild?.firstChild?.attrs.colspan).toBe(2);
    editor.destroy();
  });
});

describe('TextControl table-toolbar accessibility actions', () => {
  it('toggles the first row header', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(toggleTextControlTableHeader(editor, 'row')).toBe(true);
    const firstRow = getTable(editor).firstChild;
    expect(firstRow?.content.content.every((cell) => cell.type.name === 'tableHeader')).toBe(true);
    editor.destroy();
  });

  it('toggles the first column header', () => {
    const editor = createTableEditor();
    placeCursorInCell(editor);

    expect(toggleTextControlTableHeader(editor, 'column')).toBe(true);
    const table = getTable(editor);
    expect(
      table.content.content.every((row) => row.firstChild?.type.name === 'tableHeader'),
    ).toBe(true);
    editor.destroy();
  });
});
