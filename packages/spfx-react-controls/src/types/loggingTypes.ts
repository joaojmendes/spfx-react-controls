/**
 * Log levels for logging operations
 */
export enum LogLevel {
  Verbose = 0,
  Info = 1,
  Warning = 2,
  Error = 3,
}

/**
 * Error types for categorizing errors.
 *
 * The semantic categories (NETWORK, SYSTEM, …) align with the taxonomy used
 * by the migrated m365-widgets controls; the legacy generic members are kept
 * for existing consumers.
 */
export enum ErrorType {
  Error = 'Error',
  Warning = 'Warning',
  Info = 'Info',
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  BUSINESS_LOGIC = 'BUSINESS_LOGIC',
  SYSTEM = 'SYSTEM',
  UNKNOWN = 'UNKNOWN',
}
