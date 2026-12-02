import { Extension } from '@tiptap/core';
import {
  DEFAULT_TEXT_CONTROL_CELL_FILL,
  DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT,
  DEFAULT_TEXT_CONTROL_TABLE_ACCENT,
  DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
  DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
  DEFAULT_TEXT_CONTROL_TABLE_STYLE,
  normalizeTextControlCellVerticalAlignment,
  normalizeTextControlTableAccent,
  normalizeTextControlTableAlignment,
  normalizeTextControlTableBorderColor,
  normalizeTextControlTableBorderLineStyle,
  normalizeTextControlTableBorderWeight,
  normalizeTextControlTableStyle,
  parseTextControlTableBorderStyle,
  parseTextControlCellFill,
  renderTextControlCellFill,
  renderTextControlTableBorderStyle,
} from './textControlTableHelpers';

export const TextControlAttributesExtension = Extension.create({
  name: 'textControlAttributes',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading'],
        attributes: {
          textSpacing: {
            default: null,
            parseHTML: (element: HTMLElement) => element.getAttribute('data-text-spacing'),
            renderHTML: (attributes: { textSpacing?: string | null }) => (
              attributes.textSpacing ? { 'data-text-spacing': attributes.textSpacing } : {}
            ),
          },
        },
      },
      {
        types: ['bulletList', 'orderedList'],
        attributes: {
          listStyleType: {
            default: null,
            parseHTML: (element: HTMLElement) => element.style.listStyleType || null,
            renderHTML: (attributes: { listStyleType?: string | null }) => (
              attributes.listStyleType ? { style: `list-style-type: ${attributes.listStyleType}` } : {}
            ),
          },
        },
      },
      {
        types: ['table'],
        attributes: {
          borderStyle: {
            default: DEFAULT_TEXT_CONTROL_TABLE_BORDER_STYLE,
            parseHTML: parseTextControlTableBorderStyle,
            renderHTML: (attributes: { borderStyle?: unknown }) => (
              renderTextControlTableBorderStyle(attributes.borderStyle)
            ),
          },
          borderWeight: {
            default: DEFAULT_TEXT_CONTROL_TABLE_BORDER_WEIGHT,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableBorderWeight(
              element.getAttribute('data-border-weight'),
            ),
            renderHTML: (attributes: { borderWeight?: unknown }) => ({
              'data-border-weight': normalizeTextControlTableBorderWeight(attributes.borderWeight),
            }),
          },
          borderLineStyle: {
            default: DEFAULT_TEXT_CONTROL_TABLE_BORDER_LINE_STYLE,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableBorderLineStyle(
              element.getAttribute('data-border-line-style'),
            ),
            renderHTML: (attributes: { borderLineStyle?: unknown }) => ({
              'data-border-line-style': normalizeTextControlTableBorderLineStyle(
                attributes.borderLineStyle,
              ),
            }),
          },
          borderColor: {
            default: DEFAULT_TEXT_CONTROL_TABLE_BORDER_COLOR,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableBorderColor(
              element.getAttribute('data-border-color'),
            ),
            renderHTML: (attributes: { borderColor?: unknown }) => ({
              'data-border-color': normalizeTextControlTableBorderColor(attributes.borderColor),
            }),
          },
          tableStyle: {
            default: DEFAULT_TEXT_CONTROL_TABLE_STYLE,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableStyle(
              element.getAttribute('data-table-style'),
            ),
            renderHTML: (attributes: { tableStyle?: unknown }) => ({
              'data-table-style': normalizeTextControlTableStyle(attributes.tableStyle),
            }),
          },
          tableAccent: {
            default: DEFAULT_TEXT_CONTROL_TABLE_ACCENT,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableAccent(
              element.getAttribute('data-table-accent'),
            ),
            renderHTML: (attributes: { tableAccent?: unknown }) => ({
              'data-table-accent': normalizeTextControlTableAccent(attributes.tableAccent),
            }),
          },
          tableAlignment: {
            default: DEFAULT_TEXT_CONTROL_TABLE_ALIGNMENT,
            parseHTML: (element: HTMLElement) => normalizeTextControlTableAlignment(
              element.getAttribute('data-table-alignment'),
            ),
            renderHTML: (attributes: { tableAlignment?: unknown }) => ({
              'data-table-alignment': normalizeTextControlTableAlignment(attributes.tableAlignment),
            }),
          },
          alternativeText: {
            default: null,
            parseHTML: (element: HTMLElement) => element.getAttribute('aria-label'),
            renderHTML: (attributes: { alternativeText?: unknown }) => (
              typeof attributes.alternativeText === 'string' && attributes.alternativeText.trim()
                ? { 'aria-label': attributes.alternativeText.trim() }
                : {}
            ),
          },
        },
      },
      {
        types: ['tableCell', 'tableHeader'],
        attributes: {
          verticalAlign: {
            default: DEFAULT_TEXT_CONTROL_CELL_VERTICAL_ALIGNMENT,
            parseHTML: (element: HTMLElement) => normalizeTextControlCellVerticalAlignment(
              element.getAttribute('data-cell-vertical-align') ?? element.style.verticalAlign,
            ),
            renderHTML: (attributes: { verticalAlign?: unknown }) => ({
              'data-cell-vertical-align': normalizeTextControlCellVerticalAlignment(attributes.verticalAlign),
            }),
          },
          cellFill: {
            default: DEFAULT_TEXT_CONTROL_CELL_FILL,
            parseHTML: parseTextControlCellFill,
            renderHTML: (attributes: { cellFill?: unknown }) => (
              renderTextControlCellFill(attributes.cellFill)
            ),
          },
        },
      },
    ];
  },
});
