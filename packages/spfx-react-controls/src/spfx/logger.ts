import { Log } from '@microsoft/sp-core-library';

export interface ISpfxLogger {
  verbose(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, error?: Error, data?: unknown): void;
}

function withData(message: string, data?: unknown): string {
  return data === undefined ? message : `${message} ${JSON.stringify(data)}`;
}

/**
 * Creates a logger backed by SPFx's native `Log` API
 * (`@microsoft/sp-core-library`). Messages are tagged with the component name
 * and show up in the SharePoint Unified Logging Service (ULS) when the page is
 * instrumented, plus the browser console.
 *
 * @param componentName - Name used to tag log entries
 *
 * @example
 * ```tsx
 * const logger = createLogger('UserCard');
 * logger.info('Profile loaded');
 * ```
 */
export function createLogger(componentName: string): ISpfxLogger {
  const source = componentName || 'SPFxReactControls';
  return {
    verbose: (message, data) => Log.verbose(source, withData(message, data)),
    info: (message, data) => Log.info(source, withData(message, data)),
    warn: (message, data) => Log.warn(source, withData(message, data)),
    error: (message, error, data) =>
      Log.error(source, new Error(withData(message, data), { cause: error })),
  };
}

