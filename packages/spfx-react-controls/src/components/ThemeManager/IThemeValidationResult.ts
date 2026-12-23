import type { IThemeConfiguration } from "./IThemeConfiguration";

/**
 * Outcome of validating an untrusted theme document (doc §14.5). On failure
 * `error` carries an understandable, non-technical message; `value` is only
 * present when validation passed and contains the normalized configuration.
 */
export interface IThemeValidationResult {
  value?: IThemeConfiguration;
  error?: string;
}