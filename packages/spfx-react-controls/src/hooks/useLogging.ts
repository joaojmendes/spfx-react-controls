import { useCallback, useMemo } from 'react';
import { createLogger } from '../spfx/logger';
import { LogLevel, ErrorType } from '../types/loggingTypes';
import type { IUseLoggingReturn } from '../models/IUseLogging';

export type { IUseLoggingReturn } from '../models/IUseLogging';

/**
 * Hook for logging operations
 * Backed by SPFx's native `Log` API (`@microsoft/sp-core-library`) — no
 * provider/adapter indirection is required.
 *
 * @param componentName - Optional component name used to tag log entries
 *
 * @returns Logging functions
 */
export const useLogging = (componentName: string = 'SPFxReactControls'): IUseLoggingReturn => {
  // Memoized so the returned callbacks keep a stable identity across renders.
  // Without this every consumer effect that depends on a logger callback would
  // re-run on every render.
  const logger = useMemo(() => createLogger(componentName), [componentName]);

  const log = useCallback((message: string, level: LogLevel = LogLevel.Info, data?: unknown) => {
    switch (level) {
      case LogLevel.Verbose:
        logger.verbose(message, data);
        break;
      case LogLevel.Warning:
        logger.warn(message, data);
        break;
      case LogLevel.Error:
        logger.error(message, undefined, data);
        break;
      default:
        logger.info(message, data);
    }
  }, [logger]);

  const error = useCallback((message: string, err?: Error, errorType?: ErrorType, data?: unknown) => {
    logger.error(errorType ? `${message} [${errorType}]` : message, err, data);
  }, [logger]);

  const warn = useCallback((message: string, data?: unknown) => logger.warn(message, data), [logger]);
  const info = useCallback((message: string, data?: unknown) => logger.info(message, data), [logger]);
  const verbose = useCallback((message: string, data?: unknown) => logger.verbose(message, data), [logger]);

  return {
    log,
    error,
    warn,
    info,
    verbose,
    LogLevel,
    ErrorType,
  };
};

