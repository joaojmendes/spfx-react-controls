/**
 * hooksApiData.ts
 *
 * API-reference data (parameters + return-type tables) for every hook shown in
 * the Hooks section of the showcase.  Each export is an `IPropertyDefinition[]`
 * that can be fed directly to the <ControlProps /> component.
 */

import type { IPropertyDefinition } from '../components/ControlProps';

/* ─────────────────────────────────────────────────────────────────────────────
   useFluentEmoji
───────────────────────────────────────────────────────────────────────────── */

/** No input parameters — hook takes no arguments. */
export const useFluentEmojiParams: IPropertyDefinition[] = [];

export const useFluentEmojiReturn: IPropertyDefinition[] = [
  {
    name: 'getEmoji',
    type: '(reactionType: string, style?: TeamsReactionImageStyle) => string | undefined',
    description:
      'Resolves a reaction key (e.g. "heart", "yes-tone3") and an optional render style to a CDN image URL. Returns undefined when the key is unknown.',
  },
  {
    name: 'getAvailableEmojis',
    type: '() => string[]',
    description:
      'Returns the full list of supported reaction keys across all loaded emoji packs. Useful for building pickers or validating keys at runtime.',
  },
  {
    name: 'hasEmoji',
    type: '(reactionType: string, style?: TeamsReactionImageStyle) => boolean',
    description:
      'Returns true when a valid URL exists for the given reaction key and style combination. Use as a guard before calling getEmoji.',
  },
];

/** TeamsReactionImageStyle type union — shown as a separate reference table. */
export const teamsReactionImageStyleValues: IPropertyDefinition[] = [
  { name: "'3D'",          type: 'TeamsReactionImageStyle', description: 'Rendered as a PNG with depth and lighting effects.' },
  { name: "'Color'",       type: 'TeamsReactionImageStyle', description: 'Flat SVG with full color fill. Default style used by Teams reactions.' },
  { name: "'Flat'",        type: 'TeamsReactionImageStyle', description: 'SVG outline — cleaner look for light/white backgrounds.' },
  { name: "'HighContrast'", type: 'TeamsReactionImageStyle', description: 'High-contrast SVG — designed for accessibility and system high-contrast themes.' },
];

/* ─────────────────────────────────────────────────────────────────────────────
   usePolling
───────────────────────────────────────────────────────────────────────────── */

export const usePollingParams: IPropertyDefinition[] = [
  {
    name: 'callback',
    type: '() => void | Promise<void>',
    required: true,
    description:
      'Function invoked on every tick. May be async — the hook awaits the result before scheduling the next tick, preventing overlapping executions.',
  },
  {
    name: 'interval',
    type: 'number',
    required: true,
    description: 'Delay in milliseconds between consecutive callback invocations.',
  },
  {
    name: 'immediate',
    type: 'boolean',
    defaultValue: 'true',
    description:
      "When true, the callback fires once immediately on mount (or on startPolling) before the first interval tick. Pass false to skip the initial call.",
  },
];

export const usePollingReturn: IPropertyDefinition[] = [
  {
    name: 'startPolling',
    type: '() => void',
    description: 'Begins polling. If already polling this is a no-op. Fires the callback immediately if immediate was true.',
  },
  {
    name: 'stopPolling',
    type: '() => void',
    description: 'Clears the active interval and stops polling. The component remains mounted; call startPolling to resume.',
  },
  {
    name: 'isPolling',
    type: 'boolean',
    description: 'Reflects the current polling state — true while an interval is active. Useful for toggling button states in the UI.',
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   useLogging
───────────────────────────────────────────────────────────────────────────── */

/** No input parameters. */
export const useLoggingParams: IPropertyDefinition[] = [];

export const useLoggingReturn: IPropertyDefinition[] = [
  {
    name: 'log',
    type: '(message: string, level?: LogLevel, data?: unknown) => void',
    description:
      'Generic log method. level defaults to LogLevel.Info. data is forwarded as structured context to the native SPFx Log API.',
  },
  {
    name: 'error',
    type: '(message: string, err?: Error, errorType?: ErrorType) => void',
    description:
      'Logs at LogLevel.Error. Attach the original Error object so SPFx can capture its stack trace and optionally categorise the failure with ErrorType.',
  },
  {
    name: 'warn',
    type: '(message: string, data?: unknown) => void',
    description: 'Logs at LogLevel.Warning. Use for recoverable unexpected states that do not break normal flow.',
  },
  {
    name: 'info',
    type: '(message: string, data?: unknown) => void',
    description: 'Logs at LogLevel.Info. Suitable for user actions, navigation events, and feature usage telemetry.',
  },
  {
    name: 'verbose',
    type: '(message: string, data?: unknown) => void',
    description:
      'Logs at LogLevel.Verbose. Highest noise level — use for trace-level diagnostics that would be filtered out in production.',
  },
  {
    name: 'LogLevel',
    type: 'typeof LogLevel',
    description:
      'Re-export of the LogLevel enum for convenience: Verbose = 0, Info = 1, Warning = 2, Error = 3. Pass to log() when you need explicit level control.',
  },
  {
    name: 'ErrorType',
    type: 'typeof ErrorType',
    description:
      "Re-export of the ErrorType enum: Error | Warning | Info. Pass to error() to classify failures in SPFx logs.",
  },
];

/** LogLevel enum values reference. */
export const logLevelValues: IPropertyDefinition[] = [
  { name: 'Verbose', type: '0', description: 'Fine-grained diagnostic messages. Highest volume — typically disabled in production.' },
  { name: 'Info',    type: '1', description: 'Informational messages confirming expected application behaviour.' },
  { name: 'Warning', type: '2', description: 'Potentially harmful situations that do not prevent normal operation.' },
  { name: 'Error',   type: '3', description: 'Error events that may still allow the application to continue running.' },
];

/** ErrorType enum values reference. */
export const errorTypeValues: IPropertyDefinition[] = [
  { name: "'Error'",   type: 'string', description: 'Represents a hard error — an unexpected failure that interrupted an operation.' },
  { name: "'Warning'", type: 'string', description: 'A recoverable condition that should be noted but does not constitute a failure.' },
  { name: "'Info'",    type: 'string', description: 'Informational categorisation — used when the error method is called for diagnostic rather than failure purposes.' },
];

/* ─────────────────────────────────────────────────────────────────────────────
   useIndexedDBCache / useCachedData
───────────────────────────────────────────────────────────────────────────── */

/** No input parameters for useIndexedDBCache. */
export const useIndexedDBCacheParams: IPropertyDefinition[] = [];

export const useIndexedDBCacheReturn: IPropertyDefinition[] = [
  {
    name: 'getCachedData',
    type: '(key: string) => Promise<T | undefined>',
    description:
      'Reads a cached entry by key. Returns undefined when the key does not exist or when the stored value has exceeded its TTL.',
  },
  {
    name: 'setCachedData',
    type: '(key: string, value: T, expirationInMinutes?: number) => Promise<void>',
    description:
      'Persists a value under key. Optional expirationInMinutes sets a TTL — omit or pass 0 to store indefinitely.',
  },
  {
    name: 'removeCachedData',
    type: '(key: string) => Promise<void>',
    description: 'Deletes a single entry from the storage store. Safe to call even if the key does not exist.',
  },
  {
    name: 'clearCache',
    type: '() => Promise<void>',
    description: 'Removes all entries from the storage store used by this hook instance. Does not affect other stores.',
  },
];

export const useCachedDataParams: IPropertyDefinition[] = [
  {
    name: 'key',
    type: 'string',
    required: true,
    description: 'Unique cache key. Changing key triggers a fresh fetch and re-populates the cache entry.',
  },
  {
    name: 'fetcher',
    type: '() => Promise<T>',
    required: true,
    description:
      'Async function that loads the data when no valid cache hit is found. The resolved value is written back to the cache automatically.',
  },
  {
    name: 'expirationInMinutes',
    type: 'number',
    defaultValue: 'undefined',
    description: 'Cache TTL in minutes. When omitted, the entry never expires. Pass 0 to always bypass the cache.',
  },
];

export const useCachedDataReturn: IPropertyDefinition[] = [
  {
    name: 'data',
    type: 'T | undefined',
    description: 'The resolved value from cache or the fetcher. undefined while loading or after an error.',
  },
  {
    name: 'loading',
    type: 'boolean',
    description: 'True while the fetcher is running and no cached value is available yet.',
  },
  {
    name: 'error',
    type: 'Error | undefined',
    description: 'Set when the fetcher rejects. Stays null on a successful cache hit.',
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   useAppToast
───────────────────────────────────────────────────────────────────────────── */

export const useAppToastParams: IPropertyDefinition[] = [
  {
    name: 'config',
    type: 'IAppToasterConfig',
    defaultValue: '{}',
    description: 'Optional configuration for the Toaster instance. All fields are optional.',
    interfaceDefinition: {
      name: 'IAppToasterConfig',
      kind: 'interface',
      properties: [
        { name: 'toasterId',         type: 'string',                                                                   description: 'Unique identifier for this Toaster instance. Required when mounting multiple toasters on the same page.' },
        { name: 'position',          type: "'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end'", description: 'Screen position where toasts appear. Defaults to "top-end".' },
        { name: 'dir',               type: "'ltr' | 'rtl'",                                                             description: "Text direction for toast content. Inherits from the app's FluentProvider when omitted." },
        { name: 'pauseOnHover',      type: 'boolean',                                                                  description: 'Pause the toast auto-dismiss countdown while the cursor is over the toast. Defaults to false.' },
        { name: 'pauseOnWindowBlur', type: 'boolean',                                                                  description: 'Pause the countdown when the browser window loses focus. Defaults to false.' },
      ],
    },
  },
];

export const useAppToastReturn: IPropertyDefinition[] = [
  {
    name: 'showToast',
    type: '(content: IToastContent, options?: IToastOptions) => string',
    description:
      'Low-level generic toast method. Returns the generated toastId string so you can programmatically dismiss or update the toast later.',
  },
  {
    name: 'showSuccessToast',
    type: '(title: string, body?: string, options?: IToastOptions) => string',
    description: 'Fires a success (green) toast. Returns the toastId.',
  },
  {
    name: 'showErrorToast',
    type: '(title: string, body?: string, options?: IToastOptions) => string',
    description: 'Fires an error (red) toast. Returns the toastId.',
  },
  {
    name: 'showWarningToast',
    type: '(title: string, body?: string, options?: IToastOptions) => string',
    description: 'Fires a warning (orange) toast. Returns the toastId.',
  },
  {
    name: 'showInfoToast',
    type: '(title: string, body?: string, options?: IToastOptions) => string',
    description: 'Fires an informational (blue) toast. Returns the toastId.',
  },
  {
    name: 'dismissToast',
    type: '(toastId: string) => void',
    description: 'Programmatically dismisses the toast with the given id. No-op if the id is no longer in the stack.',
  },
  {
    name: 'dismissAllToasts',
    type: '() => void',
    description: 'Clears all active toasts managed by this toaster instance.',
  },
  {
    name: 'updateToast',
    type: '(toastId: string, content: IToastContent, options?: IToastOptions) => void',
    description: 'Replaces the content and/or options of an already-visible toast in-place without dismissing it.',
  },
  {
    name: 'playToast',
    type: '(toastId: string) => void',
    description: 'Resumes the auto-dismiss countdown of a paused toast.',
  },
  {
    name: 'pauseToast',
    type: '(toastId: string) => void',
    description: 'Suspends the auto-dismiss countdown of an active toast, keeping it visible until resumed or manually dismissed.',
  },
  {
    name: 'ToasterProvider',
    type: 'React.ComponentType',
    description:
      'Mount this component once in your JSX tree (e.g. at the root of a page or layout). It renders the FluentUI Toaster element that receives and displays toast notifications.',
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   useTimeZoneHelper
───────────────────────────────────────────────────────────────────────────── */

export const useTimeZoneHelperParams: IPropertyDefinition[] = [
  {
    name: 'timezone',
    type: 'string',
    defaultValue: 'browser',
    description:
      "IANA timezone identifier (e.g. 'America/New_York', 'Europe/Lisbon'). Defaults to the value resolved by the browser's Intl API.",
  },
  {
    name: 'locale',
    type: 'string',
    defaultValue: "'en-US'",
    description: "BCP-47 locale code (e.g. 'pt-BR', 'de-DE'). Controls relative/absolute formatting output from date-fns.",
  },
];

export const useTimeZoneHelperReturn: IPropertyDefinition[] = [
  {
    name: 'timeZone',
    type: 'string',
    description: 'The resolved IANA timezone string — either the value passed as a parameter or the browser default.',
  },
  {
    name: 'getUserTimeZone',
    type: '() => string',
    description: 'Returns the resolved timezone string. Useful when you need the timezone in an event handler or callback.',
  },
  {
    name: 'convertToUserTimeZone',
    type: '(date: Date, tz?: string) => Date',
    description:
      'Converts a UTC Date to the target timezone. DST-safe via date-fns-tz. Accepts an override tz to convert to a different zone.',
  },
  {
    name: 'convertFromUserTimeZone',
    type: '(date: Date, tz?: string) => Date',
    description:
      'Converts a local Date back to UTC, treating the source as being in the specified (or default) timezone.',
  },
  {
    name: 'formatInTimeZone',
    type: '(date: Date, fmt: string, tz?: string) => string',
    description:
      "Formats a date using a date-fns format string (e.g. 'PPpp') displayed in the target timezone. Use fmt tokens from date-fns/format.",
  },
  {
    name: 'getFormatRelative',
    type: '(date: Date) => string',
    description: "Returns a locale-aware relative string such as '2 hours ago' or 'in 3 days'. Powered by date-fns formatDistanceToNow.",
  },
  {
    name: 'convertDateToUTC',
    type: '(date: Date) => Date',
    description: 'Strips timezone info from a Date and returns an equivalent UTC Date.',
  },
  {
    name: 'formatDate',
    type: "(date: Date, fmt?: string) => string",
    description:
      "Locale-aware absolute date/time formatting. Default format is 'PPpp' (e.g. 'Apr 29, 2025, 3:45 PM'). Respects the locale passed to the hook.",
  },
  {
    name: 'getTimezoneOffset',
    type: '() => number',
    description: "Returns the browser's current timezone offset in minutes (same as Date.prototype.getTimezoneOffset but always positive east of UTC).",
  },
  {
    name: 'convertToTimezone',
    type: '(date: Date, tz?: string) => string',
    description:
      "Formats a date as a locale string in a specific timezone using the Intl.DateTimeFormat API. Useful when you need a quick locale-formatted string without a format pattern.",
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   useExportData
───────────────────────────────────────────────────────────────────────────── */

/** No input parameters. */
export const useExportDataParams: IPropertyDefinition[] = [];

export const useExportDataReturn: IPropertyDefinition[] = [
  {
    name: 'exportToExcel',
    type: '<T>(data: T[] | ExportDataFetcher<T>, options?: IExportExcelOptions) => Promise<void>',
    description:
      'Downloads data as an .xlsx workbook. Pass a static array for simple exports or an ExportDataFetcher for paginated async sources. The progress dialog activates automatically.',
    interfaceDefinition: {
      name: 'IExportExcelOptions',
      kind: 'interface',
      properties: [
        { name: 'fileName',        type: 'string',                                 description: "Base file name without the .xlsx extension. Defaults to 'export'." },
        { name: 'sheetName',       type: 'string',                                 description: "Name of the main worksheet. Defaults to 'Sheet1'." },
        { name: 'headerStyle',     type: 'IExcelHeaderStyle',                      description: 'Style applied to the header row cells. See IExcelHeaderStyle below.',
          interfaceDefinition: {
            name: 'IExcelHeaderStyle',
            kind: 'interface',
            properties: [
              { name: 'bgColor',   type: 'string', description: "Background fill colour as ARGB hex, e.g. 'FF4472C4'. No fill when omitted." },
              { name: 'fontColor', type: 'string', description: "Font colour as ARGB hex. Defaults to 'FF000000' (black)." },
              { name: 'bold',      type: 'boolean', description: 'Bold header font. Defaults to true.' },
              { name: 'fontSize',  type: 'number',  description: 'Font size in points. Defaults to 12.' },
            ],
          },
        },
        { name: 'extraSheets',      type: "Array<{ sheetName: string; data: Record<string, unknown>[] }>", description: 'Additional worksheets appended after the main data sheet.' },
        { name: 'includeMetaSheet', type: 'boolean',                               description: 'Appends an "Export Info" sheet with export timestamp and row count.' },
        { name: 'dialogTitle',      type: 'string',                                description: "Custom title shown in the progress dialog. Defaults to 'Exporting to Excel…'." },
      ],
    },
  },
  {
    name: 'exportToJSON',
    type: '<T>(data: T | (() => Promise<T>), options?: IExportJSONOptions) => Promise<void>',
    description:
      'Downloads data as a .json file. Pass a value directly or an async function that resolves the value. The progress dialog activates automatically.',
    interfaceDefinition: {
      name: 'IExportJSONOptions',
      kind: 'interface',
      properties: [
        { name: 'fileName',    type: 'string', description: "Base file name without the .json extension. Defaults to 'export'." },
        { name: 'indent',      type: 'number', description: 'JSON indentation spaces. Defaults to 2.' },
        { name: 'dialogTitle', type: 'string', description: "Custom title shown in the progress dialog. Defaults to 'Exporting to JSON…'." },
      ],
    },
  },
  {
    name: 'exportToCSV',
    type: '<T>(data: T[] | ExportDataFetcher<T>, options?: IExportCSVOptions) => Promise<void>',
    description:
      'Downloads data as a .csv file. Pass a static array or an async paginated fetcher. A UTF-8 BOM is prepended for correct Excel opening.',
    interfaceDefinition: {
      name: 'IExportCSVOptions',
      kind: 'interface',
      properties: [
        { name: 'fileName',    type: 'string', description: "Base file name without the .csv extension. Defaults to 'export'." },
        { name: 'delimiter',   type: 'string', description: "Column delimiter character. Defaults to ','." },
        { name: 'dialogTitle', type: 'string', description: "Custom title shown in the progress dialog. Defaults to 'Exporting to CSV…'." },
      ],
    },
  },
  {
    name: 'ProgressDialog',
    type: 'React.ReactElement',
    description:
      'Render this element once in your component tree. It shows a Fluent dialog with a progress bar while an export operation is running. Place it next to the export trigger button.',
  },
];

/** ExportDataFetcher type reference. */
export const exportDataFetcherParams: IPropertyDefinition[] = [
  {
    name: 'onProgress',
    type: '(current: number, total: number) => void',
    required: true,
    description:
      'Callback your fetcher must call after loading each page. Drives the progress bar in the dialog. current = rows loaded so far, total = expected total rows.',
  },
];
