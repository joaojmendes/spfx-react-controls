/* ─── useExportData Showcase — Code Samples ─────────────────────────────────── */

export const useExportDataBasicCode = `import { useExportData } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { exportToExcel, exportToJSON, exportToCSV, ProgressDialog } = useExportData();

  // Static array — no async required
  const data = [
    { name: 'Alice', department: 'Engineering', salary: 95000 },
    { name: 'Bob',   department: 'Product',     salary: 88000 },
  ];

  return (
    <>
      {/* Mount the dialog once — it manages its own visibility */}
      {ProgressDialog}

      <button onClick={() => exportToExcel(data, { fileName: 'employees' })}>
        Export Excel
      </button>
      <button onClick={() => exportToCSV(data, { fileName: 'employees' })}>
        Export CSV
      </button>
      <button onClick={() => exportToJSON(data, { fileName: 'employees' })}>
        Export JSON
      </button>
    </>
  );
}`;

export const useExportDataAsyncCode = `import { useExportData, ExportDataFetcher } from '@spteck/spfx-react-controls';

interface IEmployee {
  id: number;
  name: string;
  department: string;
}

function MyComponent() {
  const { exportToExcel, ProgressDialog } = useExportData();

  // Paginated fetcher — receives a progress reporter
  const fetcher: ExportDataFetcher<IEmployee> = async (onProgress) => {
    const PAGE_SIZE = 100;
    const total = 500; // known ahead of time (e.g. from a COUNT query)
    const all: IEmployee[] = [];

    for (let page = 0; page < Math.ceil(total / PAGE_SIZE); page++) {
      const rows = await fetch(\`/api/employees?page=\${page}&size=\${PAGE_SIZE}\`)
        .then((r) => r.json());

      all.push(...rows);
      onProgress(all.length, total);   // updates the progress bar
    }

    return all;
  };

  return (
    <>
      {ProgressDialog}
      <button
        onClick={() =>
          exportToExcel(fetcher, {
            fileName:   'employees-full',
            sheetName:  'Employees',
            dialogTitle: 'Exporting all employees…',
            headerStyle: { bgColor: '#217346', fontColor: '#ffffff', bold: true },
          })
        }
      >
        Export 500 rows with progress
      </button>
    </>
  );
}`;

export const useExportDataExcelOptionsCode = `import { useExportData } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { exportToExcel, ProgressDialog } = useExportData();

  const handleExport = async () => {
    await exportToExcel(employeeRows, {
      fileName:  'hr-report',
      sheetName: 'Employees',

      // Style the header row
      headerStyle: {
        bgColor:   '#1e3a5f',   // deep navy
        fontColor: '#ffffff',
        bold:      true,
        fontSize:  11,
      },

      // Optional extra sheets appended after the main one
      extraSheets: [
        { name: 'Summary', data: summaryRows },
        { name: 'Departments', data: deptRows },
      ],

      // Adds a "_Meta" sheet with export timestamp, row count, etc.
      includeMetaSheet: true,

      dialogTitle: 'Building HR Report…',
    });
  };

  return (
    <>
      {ProgressDialog}
      <button onClick={handleExport}>Export with options</button>
    </>
  );
}`;

export const useExportDataCSVCode = `import { useExportData, ExportDataFetcher } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { exportToCSV, exportToJSON, ProgressDialog } = useExportData();

  const fetcher: ExportDataFetcher<ISalesOrder> = async (onProgress) => {
    // Simulate paginated API calls
    const PAGE = 100;
    const total = 450;
    const result: ISalesOrder[] = [];

    for (let i = 0; i < Math.ceil(total / PAGE); i++) {
      const batch = await fetchSalesOrders(i, PAGE);
      result.push(...batch);
      onProgress(result.length, total);
    }
    return result;
  };

  return (
    <>
      {ProgressDialog}

      <button onClick={() => exportToCSV(fetcher, { fileName: 'sales-orders', delimiter: ',' })}>
        Export CSV
      </button>

      <button onClick={() => exportToJSON(fetcher, { fileName: 'sales-orders', indent: 2 })}>
        Export JSON
      </button>
    </>
  );
}`;
