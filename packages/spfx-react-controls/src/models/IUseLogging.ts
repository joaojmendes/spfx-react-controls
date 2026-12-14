import type { LogLevel, ErrorType } from '../types/loggingTypes';

export interface IUseLoggingReturn {
  /**
   * Write a message at the given log level.
   * @param message - Human-readable log message.
   * @param level - Log severity. Defaults to `LogLevel.Info`.
   * @param data - Optional structured data to attach to the entry.
   */
  log: (message: string, level?: LogLevel, data?: unknown) => void;
  /**
   * Record an error with optional stack trace, categorisation and extra data.
   * @param message - Human-readable error summary.
   * @param err - The caught `Error` object, if available.
   * @param errorType - Optional semantic error category.
   * @param data - Optional structured data to attach to the entry.
   */
  error: (message: string, err?: Error, errorType?: ErrorType, data?: unknown) => void;
  /**
   * Write a warning-level message.
   * @param message - Human-readable warning message.
   * @param data - Optional structured data to attach to the entry.
   */
  warn: (message: string, data?: unknown) => void;
  /**
   * Write an informational message.
   * @param message - Human-readable info message.
   * @param data - Optional structured data to attach to the entry.
   */
  info: (message: string, data?: unknown) => void;
  /**
   * Write a verbose / debug message.
   * @param message - Human-readable verbose message.
   * @param data - Optional structured data to attach to the entry.
   */
  verbose: (message: string, data?: unknown) => void;
  /** Reference to the `LogLevel` enum for use in consuming code. */
  LogLevel: typeof LogLevel;
  /** Reference to the `ErrorType` enum for use in consuming code. */
  ErrorType: typeof ErrorType;
}
