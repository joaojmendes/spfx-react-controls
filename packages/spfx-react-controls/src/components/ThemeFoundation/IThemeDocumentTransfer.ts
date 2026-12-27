import type { IThemeConfiguration } from "./IThemeConfiguration";

/**
 * Outcome of importing an untrusted theme document (doc §14.5): either a
 * validated configuration the host may adopt, or a human-readable error.
 * The host decides what to do with the value (replace its draft, merge, or
 * discard); this module never mutates anything.
 */
export interface IThemeDocumentTransfer {
  configuration?: IThemeConfiguration;
  error?: string;
}