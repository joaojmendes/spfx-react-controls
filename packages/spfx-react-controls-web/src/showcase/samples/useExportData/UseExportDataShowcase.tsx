import React, { useCallback } from 'react';
import { tokens, Badge, Button, Divider } from '@fluentui/react-components';
import {
  ArrowDownload24Regular,
  Table24Regular,
  DataHistogram24Regular,
  Code24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl, useExportData } from '@spteck/spfx-react-controls';

import {
  useExportDataBasicCode,
  useExportDataAsyncCode,
  useExportDataExcelOptionsCode,
  useExportDataCSVCode,
} from '../../data/exportDataShowcaseCodeSamples';
import {
  employeeData,
  salesOrderData,
  eventLogData,
  type IEmployee,
  type ISalesOrder,
  type IEventLog,
} from '../../data/exportDataShowcaseData';
import { useExportDataReturn, exportDataFetcherParams } from '../../data/hooksApiData';

/* ─── Stat card ─────────────────────────────────────────────────────────────── */

interface IStatCardProps {
  label: string;
  value: string | number;
  color?: string;
}

const StatCard: React.FC<IStatCardProps> = ({ label, value, color }) => (
  <Stack
    direction="vertical"
    gap="xs"
    style={{
      padding: '14px 20px',
      borderRadius: tokens.borderRadiusMedium,
      background: tokens.colorNeutralBackground3,
      minWidth: 120,
      flex: 1,
    }}
  >
    <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
      {label}
    </TypographyControl>
    <TypographyControl fontSize="xl" fontWeight="bold" color={color ?? tokens.colorBrandForeground1}>
      {value}
    </TypographyControl>
  </Stack>
);

type EmployeeExportRow = IEmployee & Record<string, unknown>;
type SalesOrderExportRow = ISalesOrder & Record<string, unknown>;
type EventLogExportRow = IEventLog & Record<string, unknown>;
type ExportDataFetcher<T extends Record<string, unknown>> = (
  onProgress: (current: number, total: number) => void,
) => Promise<T[]>;

/* ─── Async fetcher helpers (simulate pagination with a small delay) ─────────── */

const makeFetcher = <T extends Record<string, unknown>,>(dataset: T[], label: string): ExportDataFetcher<T> =>
  async (onProgress) => {
    const PAGE = 50;
    const total = dataset.length;
    const result: T[] = [];
    const pages = Math.ceil(total / PAGE);

    for (let p = 0; p < pages; p++) {
      await new Promise<void>((resolve) => setTimeout(resolve, 80)); // simulate network latency
      const batch = dataset.slice(p * PAGE, p * PAGE + PAGE);
      result.push(...batch);
      onProgress(result.length, total);
      void label; // prevent unused-var lint
    }

    return result;
  };

/* ─── Demo sections ─────────────────────────────────────────────────────────── */

const EmployeesDemo: React.FC = () => {
  const { exportToExcel, exportToJSON, exportToCSV, ProgressDialog } = useExportData();
  const employeeRows = employeeData as EmployeeExportRow[];

  const asyncFetcher = useCallback(
    (): ReturnType<ExportDataFetcher<EmployeeExportRow>> =>
      makeFetcher(employeeRows, 'employees')((c, t) => void [c, t]),
    [],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher: ExportDataFetcher<EmployeeExportRow> = useCallback(
    makeFetcher(employeeRows, 'employees'),
    [],
  );

  return (
    <>
      {ProgressDialog}

      <Stack direction="vertical" gap="l">
        {/* Stats */}
        <Stack direction="horizontal" gap="m" wrap>
          <StatCard label="TOTAL ROWS" value={employeeData.length} />
          <StatCard label="COLUMNS" value={Object.keys(employeeData[0]).length} />
          <StatCard
            label="DEPARTMENTS"
            value={new Set(employeeData.map((e) => e.department)).size}
            color={tokens.colorPaletteTealForeground2}
          />
          <StatCard
            label="COUNTRIES"
            value={new Set(employeeData.map((e) => e.country)).size}
            color={tokens.colorPaletteGoldForeground2}
          />
        </Stack>

        {/* Preview table */}
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            FIRST 5 ROWS
          </TypographyControl>
          <div style={{ overflowX: 'auto', borderRadius: tokens.borderRadiusMedium, border: `1px solid ${tokens.colorNeutralStroke2}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: tokens.colorNeutralBackground3 }}>
                  {['ID', 'Name', 'Department', 'Job Title', 'Salary', 'Country', 'Hire Date', 'Active'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', whiteSpace: 'nowrap', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, color: tokens.colorNeutralForeground2, fontWeight: 600 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employeeData.slice(0, 5).map((e) => (
                  <tr key={e.id} style={{ borderBottom: `1px solid ${tokens.colorNeutralStroke3}` }}>
                    <td style={{ padding: '7px 12px' }}>{e.id}</td>
                    <td style={{ padding: '7px 12px', whiteSpace: 'nowrap' }}>{e.firstName} {e.lastName}</td>
                    <td style={{ padding: '7px 12px' }}><Badge appearance="outline" size="small">{e.department}</Badge></td>
                    <td style={{ padding: '7px 12px', whiteSpace: 'nowrap', color: tokens.colorNeutralForeground3 }}>{e.jobTitle}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums' }}>${e.salary.toLocaleString()}</td>
                    <td style={{ padding: '7px 12px' }}>{e.country}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums' }}>{e.hireDate}</td>
                    <td style={{ padding: '7px 12px' }}>
                      <Badge appearance="filled" color={e.isActive ? 'success' : 'subtle'} size="small">
                        {e.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            … and {employeeData.length - 5} more rows
          </TypographyControl>
        </Stack>

        <Divider />

        {/* Export buttons */}
        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            EXPORT OPTIONS
          </TypographyControl>
          <Stack direction="horizontal" gap="s" wrap>
            <Button
              appearance="primary"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                exportToExcel(employeeRows, {
                  fileName: 'employees',
                  sheetName: 'Employees',
                  headerStyle: { bgColor: '#217346', fontColor: '#ffffff', bold: true },
                  includeMetaSheet: true,
                  dialogTitle: 'Exporting employee data…',
                })
              }
            >
              Excel — static array ({employeeData.length} rows)
            </Button>

            <Button
              appearance="outline"
              icon={<Table24Regular />}
              onClick={() =>
                exportToExcel(fetcher, {
                  fileName: 'employees-async',
                  sheetName: 'Employees',
                  headerStyle: { bgColor: '#1e3a5f', fontColor: '#ffffff', bold: true, fontSize: 11 },
                  includeMetaSheet: true,
                  dialogTitle: 'Fetching employees page by page…',
                })
              }
            >
              Excel — async paginated ({employeeData.length} rows)
            </Button>

            <Button
              appearance="outline"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                exportToCSV(employeeRows, {
                  fileName: 'employees',
                  dialogTitle: 'Exporting CSV…',
                })
              }
            >
              CSV ({employeeData.length} rows)
            </Button>

            <Button
              appearance="subtle"
              icon={<Code24Regular />}
              onClick={() =>
                exportToJSON(employeeRows, {
                  fileName: 'employees',
                  indent: 2,
                  dialogTitle: 'Serialising to JSON…',
                })
              }
            >
              JSON ({employeeData.length} rows)
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};

const SalesOrdersDemo: React.FC = () => {
  const { exportToExcel, exportToCSV, exportToJSON, ProgressDialog } = useExportData();
  const salesOrderRows = salesOrderData as SalesOrderExportRow[];

  const fetcher: ExportDataFetcher<SalesOrderExportRow> = useCallback(
    makeFetcher(salesOrderRows, 'sales-orders'),
    [],
  );

  return (
    <>
      {ProgressDialog}

      <Stack direction="vertical" gap="l">
        {/* Stats */}
        <Stack direction="horizontal" gap="m" wrap>
          <StatCard label="TOTAL ORDERS" value={salesOrderData.length} />
          <StatCard
            label="TOTAL REVENUE"
            value={`$${salesOrderData.reduce((s, o) => s + o.total, 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            color={tokens.colorPaletteGreenForeground2}
          />
          <StatCard
            label="UNIQUE CUSTOMERS"
            value={new Set(salesOrderData.map((o) => o.customerName)).size}
            color={tokens.colorPaletteTealForeground2}
          />
          <StatCard
            label="REGIONS"
            value={new Set(salesOrderData.map((o) => o.region)).size}
            color={tokens.colorPaletteGoldForeground2}
          />
        </Stack>

        {/* Preview */}
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            FIRST 5 ROWS
          </TypographyControl>
          <div style={{ overflowX: 'auto', borderRadius: tokens.borderRadiusMedium, border: `1px solid ${tokens.colorNeutralStroke2}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: tokens.colorNeutralBackground3 }}>
                  {['Order ID', 'Customer', 'Product', 'Qty', 'Unit Price', 'Total', 'Date', 'Status', 'Region'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', whiteSpace: 'nowrap', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, color: tokens.colorNeutralForeground2, fontWeight: 600 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {salesOrderData.slice(0, 5).map((o) => (
                  <tr key={o.orderId} style={{ borderBottom: `1px solid ${tokens.colorNeutralStroke3}` }}>
                    <td style={{ padding: '7px 12px', fontFamily: 'monospace' }}>{o.orderId}</td>
                    <td style={{ padding: '7px 12px', whiteSpace: 'nowrap' }}>{o.customerName}</td>
                    <td style={{ padding: '7px 12px', whiteSpace: 'nowrap', color: tokens.colorNeutralForeground3 }}>{o.product}</td>
                    <td style={{ padding: '7px 12px', textAlign: 'center' }}>{o.quantity}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums' }}>${o.unitPrice.toFixed(2)}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>${o.total.toFixed(2)}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums' }}>{o.orderDate}</td>
                    <td style={{ padding: '7px 12px' }}>
                      <Badge
                        appearance="filled"
                        color={
                          o.status === 'Delivered' ? 'success' :
                          o.status === 'Shipped' ? 'brand' :
                          o.status === 'Cancelled' || o.status === 'Returned' ? 'danger' : 'warning'
                        }
                        size="small"
                      >
                        {o.status}
                      </Badge>
                    </td>
                    <td style={{ padding: '7px 12px' }}>{o.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            … and {salesOrderData.length - 5} more rows
          </TypographyControl>
        </Stack>

        <Divider />

        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            EXPORT OPTIONS
          </TypographyControl>
          <Stack direction="horizontal" gap="s" wrap>
            <Button
              appearance="primary"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                exportToExcel(fetcher, {
                  fileName: 'sales-orders',
                  sheetName: 'Sales Orders',
                  headerStyle: { bgColor: '#2e4057', fontColor: '#ffffff', bold: true },
                  includeMetaSheet: true,
                  dialogTitle: 'Fetching sales orders…',
                })
              }
            >
              Excel async ({salesOrderData.length} rows)
            </Button>

            <Button
              appearance="outline"
              icon={<DataHistogram24Regular />}
              onClick={() =>
                exportToExcel(salesOrderRows, {
                  fileName: 'sales-orders-static',
                  sheetName: 'Sales Orders',
                  headerStyle: { bgColor: '#c44b1a', fontColor: '#ffffff', bold: true },
                  dialogTitle: 'Exporting sales orders…',
                })
              }
            >
              Excel static ({salesOrderData.length} rows)
            </Button>

            <Button
              appearance="outline"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                exportToCSV(salesOrderRows, {
                  fileName: 'sales-orders',
                  dialogTitle: 'Exporting CSV…',
                })
              }
            >
              CSV ({salesOrderData.length} rows)
            </Button>

            <Button
              appearance="subtle"
              icon={<Code24Regular />}
              onClick={() =>
               
                exportToJSON(salesOrderRows, {
                  fileName: 'sales-orders',
                  indent: 2,
                  dialogTitle: 'Serialising to JSON…',
                })
              }
            >
              JSON ({salesOrderData.length} rows)
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};

const EventLogsDemo: React.FC = () => {
  const { exportToExcel, exportToCSV, exportToJSON, ProgressDialog } = useExportData();
  const eventLogRows = eventLogData as EventLogExportRow[];

  const fetcher: ExportDataFetcher<EventLogExportRow> = useCallback(
    makeFetcher(eventLogRows, 'event-logs'),
    [],
  );

  const levelCounts = eventLogData.reduce<Record<string, number>>((acc, e) => {
    acc[e.level] = (acc[e.level] ?? 0) + 1;
    return acc;
  }, {});

  const levelColor: Record<string, 'danger' | 'warning' | 'success' | 'informative' | 'subtle'> = {
    ERROR: 'danger',
    FATAL: 'danger',
    WARN: 'warning',
    INFO: 'informative',
    DEBUG: 'subtle',
  };

  return (
    <>
      {ProgressDialog}

      <Stack direction="vertical" gap="l">
        {/* Stats */}
        <Stack direction="horizontal" gap="m" wrap>
          <StatCard label="TOTAL EVENTS" value={eventLogData.length} />
          {Object.entries(levelCounts).map(([lvl, cnt]) => (
            <StatCard
              key={lvl}
              label={lvl}
              value={cnt}
              color={
                lvl === 'ERROR' || lvl === 'FATAL' ? tokens.colorPaletteRedForeground2 :
                lvl === 'WARN' ? tokens.colorPaletteMarigoldForeground2 :
                lvl === 'INFO' ? tokens.colorPaletteRoyalBlueForeground2 :
                tokens.colorNeutralForeground3
              }
            />
          ))}
        </Stack>

        {/* Preview */}
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            FIRST 5 ROWS
          </TypographyControl>
          <div style={{ overflowX: 'auto', borderRadius: tokens.borderRadiusMedium, border: `1px solid ${tokens.colorNeutralStroke2}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: tokens.colorNeutralBackground3 }}>
                  {['Level', 'Timestamp', 'Source', 'Message', 'User', 'IP', 'Duration', 'Env'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', whiteSpace: 'nowrap', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, color: tokens.colorNeutralForeground2, fontWeight: 600 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {eventLogData.slice(0, 5).map((ev) => (
                  <tr key={ev.eventId} style={{ borderBottom: `1px solid ${tokens.colorNeutralStroke3}` }}>
                    <td style={{ padding: '7px 12px' }}>
                      <Badge appearance="filled" color={levelColor[ev.level] ?? 'subtle'} size="small">
                        {ev.level}
                      </Badge>
                    </td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', fontSize: 12 }}>{ev.timestamp}</td>
                    <td style={{ padding: '7px 12px', fontFamily: 'monospace', fontSize: 12 }}>{ev.source}</td>
                    <td style={{ padding: '7px 12px', color: tokens.colorNeutralForeground2 }}>{ev.message}</td>
                    <td style={{ padding: '7px 12px', fontFamily: 'monospace', fontSize: 12 }}>{ev.userId}</td>
                    <td style={{ padding: '7px 12px', fontFamily: 'monospace', fontSize: 12 }}>{ev.ipAddress}</td>
                    <td style={{ padding: '7px 12px', fontVariantNumeric: 'tabular-nums' }}>{ev.durationMs} ms</td>
                    <td style={{ padding: '7px 12px' }}>
                      <Badge appearance="outline" size="small">{ev.environment}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            … and {eventLogData.length - 5} more events
          </TypographyControl>
        </Stack>

        <Divider />

        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            EXPORT OPTIONS
          </TypographyControl>
          <Stack direction="horizontal" gap="s" wrap>
            <Button
              appearance="primary"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                exportToExcel(fetcher, {
                  fileName: 'event-logs',
                  sheetName: 'Events',
                  headerStyle: { bgColor: '#4b0082', fontColor: '#ffffff', bold: true },
                  includeMetaSheet: true,
                  dialogTitle: 'Fetching event logs…',
                })
              }
            >
              Excel async ({eventLogData.length} events)
            </Button>

            <Button
              appearance="outline"
              icon={<ArrowDownload24Regular />}
              onClick={() =>
                
                exportToCSV(eventLogRows, {
                  fileName: 'event-logs',
                  dialogTitle: 'Exporting log CSV…',
                })
              }
            >
              CSV ({eventLogData.length} events)
            </Button>

            <Button
              appearance="subtle"
              icon={<Code24Regular />}
              onClick={() =>
               
                exportToJSON(eventLogRows, {
                  fileName: 'event-logs',
                  indent: 2,
                  dialogTitle: 'Serialising logs to JSON…',
                })
              }
            >
              JSON ({eventLogData.length} events)
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};

/* ─── Page ───────────────────────────────────────────────────────────────────── */

export const UseExportDataShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="useExportData"
      badge="Hook"
      description="Export any dataset to Excel (.xlsx), CSV, or JSON with a built-in progress dialog. Supports both static arrays and async paginated fetchers — perfect for large datasets loaded from an API."
    />

    {/* Quick overview badges */}
    <Stack direction="horizontal" gap="s" wrap>
      {['sheetjs-style', 'file-saver', 'Fluent Dialog', 'async fetcher', 'header styles', 'meta sheet', 'UTF-8 BOM'].map((tag) => (
        <Badge key={tag} appearance="tint" color="brand" size="medium">{tag}</Badge>
      ))}
    </Stack>

    {/* Section 1 — Basic usage */}
    <ShowcaseSection
      title="Basic usage"
      description="Pass a static array directly — no async required. Mount {ProgressDialog} once in your JSX to get the built-in progress overlay."
      code={useExportDataBasicCode}
    >
      <EmployeesDemo />
    </ShowcaseSection>

    {/* Section 2 — Sales orders */}
    <ShowcaseSection
      title="Async paginated fetcher — Sales Orders"
      description="Supply an ExportDataFetcher function instead of an array. Call onProgress(current, total) after each page to drive the progress bar. The fetcher below simulates 50-row pages with a small network delay."
      code={useExportDataAsyncCode}
    >
      <SalesOrdersDemo />
    </ShowcaseSection>

    {/* Section 3 — Event logs */}
    <ShowcaseSection
      title="Large structured dataset — Event Logs"
      description="500 structured log entries exported with coloured header rows. Includes CSV and JSON variants."
      code={useExportDataCSVCode}
    >
      <EventLogsDemo />
    </ShowcaseSection>

    {/* Section 4 — Excel options reference */}
    <ShowcaseSection
      title="Excel options reference"
      description="Full list of IExportExcelOptions: custom header colours, extra sheets, meta sheet, and dialog title."
      code={useExportDataExcelOptionsCode}
    >
      <Stack direction="vertical" gap="m">
        <TypographyControl fontSize="s" color={tokens.colorNeutralForeground2}>
          All Excel options are optional. Default behaviour: auto-fit column widths, no header styling, file name derived from the current timestamp.
        </TypographyControl>
        <Stack direction="horizontal" gap="m" wrap>
          {[
            { prop: 'fileName', type: 'string', desc: 'Base file name (without .xlsx)' },
            { prop: 'sheetName', type: 'string', desc: 'Name of the primary sheet' },
            { prop: 'headerStyle', type: 'IExcelHeaderStyle', desc: 'bgColor, fontColor, bold, fontSize' },
            { prop: 'extraSheets', type: 'Array<{ name, data }>', desc: 'Additional sheets appended after the main one' },
            { prop: 'includeMetaSheet', type: 'boolean', desc: 'Appends a _Meta sheet with timestamp & row count' },
            { prop: 'dialogTitle', type: 'string', desc: 'Custom title shown in the progress dialog' },
          ].map(({ prop, type, desc }) => (
            <Stack
              key={prop}
              direction="vertical"
              gap="xs"
              style={{
                padding: '12px 16px',
                borderRadius: tokens.borderRadiusMedium,
                background: tokens.colorNeutralBackground3,
                minWidth: 200,
                flex: 1,
              }}
            >
              <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorBrandForeground1}>
                {prop}
              </TypographyControl>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
                {type}
              </TypographyControl>
              <TypographyControl fontSize="xs">
                {desc}
              </TypographyControl>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </ShowcaseSection>

    {/* Section 5 — API Reference */}
    <ShowcaseSection
      title="API Reference — Return type"
      description="useExportData() takes no parameters. The table below documents each method and element it returns, including the nested option interfaces for each export format." code={''}    >
      <ControlProps properties={useExportDataReturn} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — ExportDataFetcher<T>"
      description="ExportDataFetcher is the async paginated data-source type accepted by exportToExcel and exportToCSV. Your function receives an onProgress callback to drive the progress bar." code={''}    >
      <ControlProps properties={exportDataFetcherParams} />
    </ShowcaseSection>
  </Stack>
);
