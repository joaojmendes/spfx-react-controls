import * as React from 'react';
import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  ProgressBar,
  Text,
} from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import {
  applyHeaderStyles,
  autoFitColumns,
  escapeCsvCell,
} from '../utils/useExportDataUtils';
import type {
  ExportDataFetcher,
  IExportExcelOptions,
  IExportJSONOptions,
  IExportCSVOptions,
  IUseExportData,
} from '../models/IExportData';

// Re-export all public types from models so consumers can import them from this module.
export type {
  IExcelHeaderStyle,
  ExportDataFetcher,
  IExportExcelOptions,
  IExportJSONOptions,
  IExportCSVOptions,
  IUseExportData,
} from '../models/IExportData';

// ---------------------------------------------------------------------------
// Internal dialog state
// ---------------------------------------------------------------------------

interface IDialogState {
  isOpen: boolean;
  icon: string;
  title: string;
  current: number;
  total: number;
  error: string | undefined;
}

const CLOSED: IDialogState = {
  isOpen: false,
  icon: '',
  title: '',
  current: 0,
  total: 0,
  error: undefined,
};

// ---------------------------------------------------------------------------
// Progress dialog component (defined outside hook for stable reference)
// ---------------------------------------------------------------------------

interface IProgressDialogProps {
  state: IDialogState;
  onClose: () => void;
}

const ExportProgressDialog: React.FC<IProgressDialogProps> = ({ state, onClose }) => {
  const { isOpen, icon, title, current, total, error } = state;
  const progressValue = total > 0 ? current / total : undefined;
  const statusMessage = error
    ? 'An error occurred during export.'
    : total > 0
      ? `${current} of ${total} items processed…`
      : 'Preparing file, please wait…';

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(_e, data) => { if (!data.open && error) onClose(); }}
      modalType="alert"
    >
      <DialogSurface>
        <DialogBody>
          <DialogTitle>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {icon && <Icon icon={icon} width={22} height={22} />}
              {title}
            </span>
          </DialogTitle>
          <DialogContent>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px 0' }}>
              <Text>
                {error
                  ? 'The export failed. See the error below:'
                  : 'Please wait while your file is being prepared. This may take a moment.'}
              </Text>
              <Field validationMessage={statusMessage} validationState={error ? 'error' : 'none'}>
                <ProgressBar value={progressValue} />
              </Field>
            </div>
          </DialogContent>
          {error && (
            <DialogActions>
              <Button appearance="primary" onClick={onClose}>Close</Button>
            </DialogActions>
          )}
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Provides file download helpers for Excel (`.xlsx`), JSON, and CSV,
 * with a built-in progress dialog that shows during async exports.
 *
 * Pass a static array for instant exports, or an {@link ExportDataFetcher}
 * for paginated async sources — the dialog will track progress automatically.
 *
 * Mount `ProgressDialog` once in your component tree:
 * ```tsx
 * const { exportToExcel, exportToJSON, exportToCSV, ProgressDialog } = useExportData();
 *
 * return (
 *   <>
 *     <Button onClick={() => exportToExcel(fetcher, { fileName: 'report', includeMetaSheet: true })}>
 *       Export to Excel
 *     </Button>
 *     {ProgressDialog}
 *   </>
 * );
 * ```
 */
export const useExportData = (): IUseExportData => {
  const [dialogState, setDialogState] = React.useState<IDialogState>(CLOSED);

  const close = React.useCallback(() => setDialogState(CLOSED), []);

  const openDialog = React.useCallback((icon: string, title: string) => {
    setDialogState({ isOpen: true, icon, title, current: 0, total: 0, error: undefined });
  }, []);

  const setProgress = React.useCallback((current: number, total: number) => {
    setDialogState((s) => ({ ...s, current, total }));
  }, []);

  const setError = React.useCallback((error: string) => {
    setDialogState((s) => ({ ...s, error }));
  }, []);

  // ---- exportToExcel -------------------------------------------------------

  const exportToExcel = React.useCallback(
    async <T extends Record<string, unknown>>(
      data: T[] | ExportDataFetcher<T>,
      options?: IExportExcelOptions,
    ): Promise<void> => {
      const {
        fileName = 'export',
        sheetName = 'Sheet1',
        headerStyle = {},
        extraSheets = [],
        includeMetaSheet = false,
        dialogTitle = 'Exporting to Excel…',
      } = options ?? {};

      openDialog('vscode-icons:file-type-excel', dialogTitle);

      try {
        let rows: T[];
        if (typeof data === 'function') {
          rows = await data(setProgress);
        } else {
          setProgress(data.length, data.length);
          rows = data;
        }

        if (!rows.length) { close(); return; }

        const headers = Object.keys(rows[0]);
        const ws = XLSX.utils.json_to_sheet(rows);
        autoFitColumns(ws, headers, rows as Record<string, unknown>[]);
        applyHeaderStyles(ws, headers, headerStyle);

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, sheetName);

        for (const sheet of extraSheets) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet.data), sheet.sheetName);
        }

        if (includeMetaSheet) {
          const meta = XLSX.utils.json_to_sheet([{
            'Execution Date/Time': new Date().toString(),
            'Exported Rows': rows.length,
          }]);
          XLSX.utils.book_append_sheet(wb, meta, 'Export Info');
        }

        const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        saveAs(
          new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
          `${fileName}.xlsx`,
        );
        close();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [openDialog, close, setProgress, setError],
  );

  // ---- exportToJSON --------------------------------------------------------

  const exportToJSON = React.useCallback(
    async <T,>(
      data: T | (() => Promise<T>),
      options?: IExportJSONOptions,
    ): Promise<void> => {
      const { fileName = 'export', indent = 2, dialogTitle = 'Exporting to JSON…' } = options ?? {};

      openDialog('vscode-icons:file-type-json', dialogTitle);

      try {
        const resolved = typeof data === 'function' ? await (data as () => Promise<T>)() : data;
        const json = JSON.stringify(resolved, null, indent);
        saveAs(new Blob([json], { type: 'application/json;charset=utf-8' }), `${fileName}.json`);
        close();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [openDialog, close, setError],
  );

  // ---- exportToCSV ---------------------------------------------------------

  const exportToCSV = React.useCallback(
    async <T extends Record<string, unknown>>(
      data: T[] | ExportDataFetcher<T>,
      options?: IExportCSVOptions,
    ): Promise<void> => {
      const { fileName = 'export', delimiter = ',', dialogTitle = 'Exporting to CSV…' } = options ?? {};

      openDialog('mdi:file-delimited-outline', dialogTitle);

      try {
        let rows: T[];
        if (typeof data === 'function') {
          rows = await data(setProgress);
        } else {
          setProgress(data.length, data.length);
          rows = data;
        }

        if (!rows.length) { close(); return; }

        const headers = Object.keys(rows[0]);
        const headerLine = headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter);
        const dataLines = rows.map((row) =>
          headers.map((h) => escapeCsvCell(row[h], delimiter)).join(delimiter),
        );
        // UTF-8 BOM so Excel opens the file with correct encoding
        const csv = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
        saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${fileName}.csv`);
        close();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [openDialog, close, setProgress, setError],
  );

  // ---- ProgressDialog element ----------------------------------------------

  const ProgressDialog = React.useMemo(
    () => <ExportProgressDialog state={dialogState} onClose={close} />,
    [dialogState, close],
  );

  return { exportToExcel, exportToJSON, exportToCSV, ProgressDialog };
};
