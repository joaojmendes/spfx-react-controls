import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { describe, expect, it, vi } from 'vitest';
import { TableKit } from '../RichTextEditor/extensions';
import { RichTextEditorResizableImage } from '../RichTextEditor/RichTextEditorResizableImage';
import {
  applyTextControlCellAlignment,
  applyTextControlCellFill,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
  insertTextControlTable,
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
  parseTextControlCellFill,
  parseTextControlTableBorderStyle,
  renderTextControlCellFill,
  renderTextControlTableBorderStyle,
  splitTextControlTableCell,
  updateTextControlTableAttributes,
} from './textControlTableHelpers';

const createTableEditor = (content: Record<string, unknown>): Editor => new Editor({
  element: null,
  extensions: [StarterKit, TableKit],
  content,
});

const placeCursorInFirstCell = (editor: Editor): void => {
  let cursorPosition: number | null = null;
  editor.state.doc.descendants((node, position) => {
    if (
      cursorPosition === null
      && (node.type.name === 'tableCell' || node.type.name === 'tableHeader')
    ) {
      cursorPosition = position + 2;
      return false;
    }
    return true;
  });
  if (cursorPosition === null) throw new Error('Table cell not found');
  editor.commands.setTextSelection(cursorPosition);
};

describe('TextControl table helpers', () => {
  it('uses bordered rendering as the backward-compatible default', () => {
    expect(normalizeTextControlTableBorderStyle(undefined)).toBe(
      DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
    );
    expect(normalizeTextControlTableBorderStyle('unexpected')).toBe('bordered');
  });

  it.each([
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
  ] as const)('preserves the explicit "%s" border placement', (borderStyle) => {
    expect(normalizeTextControlTableBorderStyle(borderStyle)).toBe(borderStyle);
  });

  it('normalizes legacy all/none border values', () => {
    expect(normalizeTextControlTableBorderStyle('all')).toBe('bordered');
    expect(normalizeTextControlTableBorderStyle('none')).toBe('borderless');
  });

  it('parses and serializes each table border mode', () => {
    const borderlessTable = {
      getAttribute: vi.fn(() => 'borderless'),
    };
    const legacyTableWithoutAttribute = {
      getAttribute: vi.fn(() => null),
    };

    expect(parseTextControlTableBorderStyle(borderlessTable)).toBe('borderless');
    expect(parseTextControlTableBorderStyle(legacyTableWithoutAttribute)).toBe('bordered');
    expect(renderTextControlTableBorderStyle('borderless')).toEqual({
      'data-border-style': 'borderless',
    });
    expect(renderTextControlTableBorderStyle('bordered')).toEqual({
      'data-border-style': 'bordered',
    });
  });

  it('assigns the selected border style to an inserted table', () => {
    const chain = {
      focus: vi.fn(() => chain),
      insertTable: vi.fn(() => chain),
      updateAttributes: vi.fn(() => chain),
      run: vi.fn(() => true),
    };
    const editor = { chain: vi.fn(() => chain) } as unknown as Editor;

    const result = insertTextControlTable(editor, {
      rows: 2,
      columns: 3,
      borderStyle: 'borderless',
    });

    expect(chain.insertTable).toHaveBeenCalledWith({
      rows: 2,
      cols: 3,
      withHeaderRow: true,
    });
    expect(chain.updateAttributes).toHaveBeenCalledWith('table', {
      borderStyle: 'borderless',
    });
    expect(result).toBe(true);
  });

  it('normalizes table presentation and cell values', () => {
    expect(normalizeTextControlTableStyle('alternating-rows')).toBe('alternating-rows');
    expect(normalizeTextControlTableStyle('unknown')).toBe('plain');
    expect(normalizeTextControlTableAccent('green')).toBe('green');
    expect(normalizeTextControlTableAccent('unknown')).toBe('brand');
    expect(normalizeTextControlTableAlignment('center')).toBe('center');
    expect(normalizeTextControlTableAlignment('justify')).toBe('left');
    expect(normalizeTextControlTableBorderWeight('medium')).toBe('medium');
    expect(normalizeTextControlTableBorderWeight('unknown')).toBe(
      DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
    );
    expect(normalizeTextControlTableBorderLineStyle('dashed')).toBe('dashed');
    expect(normalizeTextControlTableBorderLineStyle('unknown')).toBe(
      DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
    );
    expect(normalizeTextControlTableBorderColor('brand')).toBe('brand');
    expect(normalizeTextControlTableBorderColor('unknown')).toBe(
      DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
    );
    expect(normalizeTextControlCellHorizontalAlignment('right')).toBe('right');
    expect(normalizeTextControlCellHorizontalAlignment('unknown')).toBe('left');
    expect(normalizeTextControlCellVerticalAlignment('bottom')).toBe('bottom');
    expect(normalizeTextControlCellVerticalAlignment('unknown')).toBe('top');
    expect(normalizeTextControlCellFill('purple')).toBe('purple');
    expect(normalizeTextControlCellFill('var(--colorBrandBackground)')).toBe(
      'var(--colorBrandBackground)',
    );
    expect(normalizeTextControlCellFill('rgba(10, 20, 30, 0.5)')).toBe(
      'rgba(10, 20, 30, 0.5)',
    );
    expect(normalizeTextControlCellFill('url(https://example.com/image.png)')).toBe('none');
    expect(normalizeTextControlCellFill('unknown')).toBe('none');
  });

  it('parses and renders theme-token and custom cell fills safely', () => {
    const themeElement = {
      getAttribute: (name: string) => (
        name === 'data-cell-fill' ? 'var(--colorBrandBackground)' : null
      ),
      style: { backgroundColor: '' },
    };
    expect(parseTextControlCellFill(themeElement)).toBe('var(--colorBrandBackground)');
    expect(renderTextControlCellFill('var(--colorBrandBackground)')).toEqual({
      'data-cell-fill': 'var(--colorBrandBackground)',
      style: 'background-color: var(--colorBrandBackground)',
    });

    const customElement = {
      getAttribute: () => null,
      style: { backgroundColor: 'rgba(10, 20, 30, 0.5)' },
    };
    expect(parseTextControlCellFill(customElement)).toBe('rgba(10, 20, 30, 0.5)');
    expect(renderTextControlCellFill('url(https://example.com/image.png)')).toEqual({
      'data-cell-fill': 'none',
    });
  });

  it('applies table and cell attributes through editor commands', () => {
    const chain = {
      focus: vi.fn(() => chain),
      updateAttributes: vi.fn(() => chain),
      setCellAttribute: vi.fn(() => chain),
      run: vi.fn(() => true),
    };
    const commands = {
      focus: vi.fn(() => true),
      setCellAttribute: vi.fn(() => true),
    };
    const editor = {
      chain: vi.fn(() => chain),
      commands,
      getAttributes: vi.fn(() => ({
        align: 'left',
        verticalAlign: 'top',
        cellFill: 'none',
      })),
      isActive: vi.fn(() => false),
    } as unknown as Editor;

    expect(updateTextControlTableAttributes(editor, { tableStyle: 'header' })).toBe(true);
    expect(applyTextControlCellAlignment(editor, 'center', 'middle')).toBe(true);
    expect(applyTextControlCellFill(editor, 'brand')).toBe(true);

    expect(chain.updateAttributes).toHaveBeenCalledWith('table', { tableStyle: 'header' });
    expect(commands.setCellAttribute).toHaveBeenCalledWith('align', 'center');
    expect(commands.setCellAttribute).toHaveBeenCalledWith('verticalAlign', 'middle');
    expect(chain.setCellAttribute).toHaveBeenCalledWith('cellFill', 'brand');
  });

  it('allows text and image blocks inside table cells', () => {
    const editor = new Editor({
      element: null,
      extensions: [
        StarterKit,
        RichTextEditorResizableImage.configure({ allowBase64: true }),
        TableKit,
      ],
      content: {
        type: 'doc',
        content: [{
          type: 'table',
          content: [{
            type: 'tableRow',
            content: [{
              type: 'tableCell',
              content: [{
                type: 'paragraph',
                content: [{ type: 'text', text: 'Supporting text' }],
              }],
            }],
          }],
        }],
      },
    });
    placeCursorInFirstCell(editor);

    expect(editor.commands.setImage({ src: 'data:image/png;base64,AA==' })).toBe(true);

    const tableCell = editor.state.doc.firstChild?.firstChild?.firstChild;
    expect(tableCell?.content.content.map((node) => node.type.name)).toEqual([
      'image',
      'paragraph',
    ]);
    expect(tableCell?.textContent).toBe('Supporting text');
    editor.destroy();
  });

  it('splits a merged cell vertically without changing its row span', () => {
    const editor = createTableEditor({
      type: 'doc',
      content: [{
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [{
              type: 'tableCell',
              attrs: { colspan: 2, rowspan: 1, colwidth: null, align: null },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Merged' }] }],
            }],
          },
          {
            type: 'tableRow',
            content: [
              { type: 'tableCell', content: [{ type: 'paragraph' }] },
              { type: 'tableCell', content: [{ type: 'paragraph' }] },
            ],
          },
        ],
      }],
    });
    placeCursorInFirstCell(editor);
    expect(editor.getAttributes('tableCell').colspan).toBe(2);
    expect(editor.can().splitCell()).toBe(true);

    expect(splitTextControlTableCell(editor, 'vertical')).toBe(true);

    const firstRow = editor.state.doc.firstChild?.firstChild;
    expect(firstRow?.childCount).toBe(2);
    expect(firstRow?.child(0).attrs.colspan).toBe(1);
    expect(firstRow?.child(1).attrs.colspan).toBe(1);
    editor.destroy();
  });

  it('splits a merged cell horizontally without changing its column span', () => {
    const editor = createTableEditor({
      type: 'doc',
      content: [{
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableCell',
                attrs: { colspan: 1, rowspan: 2, colwidth: null, align: null },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Merged' }] }],
              },
              { type: 'tableCell', content: [{ type: 'paragraph' }] },
            ],
          },
          {
            type: 'tableRow',
            content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
          },
        ],
      }],
    });
    placeCursorInFirstCell(editor);
    expect(editor.getAttributes('tableCell').rowspan).toBe(2);
    expect(editor.can().splitCell()).toBe(true);

    expect(splitTextControlTableCell(editor, 'horizontal')).toBe(true);

    const table = editor.state.doc.firstChild;
    expect(table?.child(0).childCount).toBe(2);
    expect(table?.child(1).childCount).toBe(2);
    expect(table?.child(0).child(0).attrs.rowspan).toBe(1);
    expect(table?.child(1).child(0).attrs.rowspan).toBe(1);
    editor.destroy();
  });
});
