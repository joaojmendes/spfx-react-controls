import type * as React from 'react';

/** Style applied to the header row cells of an Excel export. */
export interface IExcelHeaderStyle {
  /** Background fill colour as ARGB hex, e.g. `'FF4472C4'`. No fill when omitted. */
  bgColor?: string;
  /** Font colour as ARGB hex. Defaults to `'FF000000'` (black). */
  fontColor?: string;
  /** Bold header font. Defaults to `true`. */
  bold?: boolean;
  /** Font size in points. Defaults to `12`. */
  fontSize?: number;
}

/** Async data fetcher that calls back with progress as it loads pages. */
export type ExportDataFetcher<T> = (
  onProgress: (current: number, total: number) => void,
) => Promise<T[]>;

export interface IExportExcelOptions {
  /** Output file name without extension. Defaults to `'export'`. */
  fileName?: string;
  /** Main worksheet name. Defaults to `'Sheet1'`. */
  sheetName?: string;
  /** Header row style. */
  headerStyle?: IExcelHeaderStyle;
  /** Additional sheets to append after the main data sheet. */
  extraSheets?: Array<{ sheetName: string; data: Record<string, unknown>[] }>;
  /** Appends an "Export Info" sheet with execution date and row count. */
  includeMetaSheet?: boolean;
  /** Title shown in the progress dialog. Defaults to `'Exporting to Excel…'`. */
  dialogTitle?: string;
}

export interface IExportJSONOptions {
  /** Output file name without extension. Defaults to `'export'`. */
  fileName?: string;
  /** JSON indentation spaces. Defaults to `2`. */
  indent?: number;
  /** Title shown in the progress dialog. Defaults to `'Exporting to JSON…'`. */
  dialogTitle?: string;
}

export interface IExportCSVOptions {
  /** Output file name without extension. Defaults to `'export'`. */
  fileName?: string;
  /** Column delimiter. Defaults to `','`. */
  delimiter?: string;
  /** Title shown in the progress dialog. Defaults to `'Exporting to CSV…'`. */
  dialogTitle?: string;
}

/** Return type of {@link useExportData}. */
export interface IUseExportData {
  /**
   * Download data as an `.xlsx` workbook.
   * Pass a static array or an async {@link ExportDataFetcher} for paginated sources.
   */
  exportToExcel: <T extends Record<string, unknown>>(
    data: T[] | ExportDataFetcher<T>,
    options?: IExportExcelOptions,
  ) => Promise<void>;
  /**
   * Download data as a `.json` file.
   * Pass a value or an async function that resolves the value.
   */
  exportToJSON: <T>(
    data: T | (() => Promise<T>),
    options?: IExportJSONOptions,
  ) => Promise<void>;
  /**
   * Download data as a `.csv` file.
   * Pass a static array or an async {@link ExportDataFetcher} for paginated sources.
   */
  exportToCSV: <T extends Record<string, unknown>>(
    data: T[] | ExportDataFetcher<T>,
    options?: IExportCSVOptions,
  ) => Promise<void>;
  /**
   * Render this element once in your component tree to show the progress dialog.
   * @example
   * ```tsx
   * const { exportToExcel, ProgressDialog } = useExportData();
   * return <><Button onClick={() => exportToExcel(fetcher)}>Export</Button>{ProgressDialog}</>;
   * ```
   */
  ProgressDialog: React.ReactElement;
}
