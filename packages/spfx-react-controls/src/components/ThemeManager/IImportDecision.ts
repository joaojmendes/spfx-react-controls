import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";

/**
 * Outcome of parsing an untrusted theme file: either a full validated
 * configuration or a typed error. The import UI decides how to adopt it
 * (merge custom themes vs. restore the whole configuration).
 */
export type IImportDecision =
  | { kind: "configuration"; configuration: IThemeConfiguration }
  | { kind: "error"; error: string };