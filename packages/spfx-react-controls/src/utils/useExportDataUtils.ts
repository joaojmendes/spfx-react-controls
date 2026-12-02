import * as XLSX from 'xlsx-js-style';
import type { IExcelHeaderStyle } from '../models/IExportData';

export type { IExcelHeaderStyle } from '../models/IExportData';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

type CellStyle = NonNullable<XLSX.CellObject['s']>;

/**
 * Builds a SheetJS cell style object for a header cell.
 */
export function buildHeaderCellStyle(style: IExcelHeaderStyle): CellStyle {
  const { bgColor, fontColor = 'FF000000', bold = true, fontSize = 12 } = style;
  const cellStyle: CellStyle = {
    font: { bold, sz: String(fontSize), color: { rgb: fontColor } },
    alignment: { horizontal: 'center', vertical: 'center', wrapText: false },
    border: { bottom: { style: 'thin', color: { rgb: 'FFD9D9D9' } } },
  } as CellStyle;
  if (bgColor) {
    (cellStyle as Record<string, unknown>)['fill'] = { patternType: 'solid', fgColor: { rgb: bgColor } };
  }
  return cellStyle;
}

/**
 * Applies header styles to the first row of a worksheet.
 */
export function applyHeaderStyles(
  ws: XLSX.WorkSheet,
  headers: string[],
  style: IExcelHeaderStyle,
): void {
  const cellStyle = buildHeaderCellStyle(style);
  headers.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: 0, c });
    if (ws[ref]) ws[ref].s = cellStyle;
  });
}

/**
 * Sets the `!cols` metadata on a worksheet so each column is auto-fitted
 * to the widest value (header or data).
 */
export function autoFitColumns(
  ws: XLSX.WorkSheet,
  headers: string[],
  data: Record<string, unknown>[],
): void {
  ws['!cols'] = headers.map((h) => ({
    wch:
      Math.max(h.length, ...data.map((r) => (r[h] == null ? 0 : String(r[h]).length))) + 2,
  }));
}

/**
 * Escapes a single CSV cell value, quoting it when it contains the delimiter,
 * double-quotes, or newlines.
 */
export function escapeCsvCell(value: unknown, delimiter: string): string {
  const str = value == null ? '' : String(value);
  const needsQuoting =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r');
  return needsQuoting ? `"${str.replace(/"/g, '""')}"` : str;
}
