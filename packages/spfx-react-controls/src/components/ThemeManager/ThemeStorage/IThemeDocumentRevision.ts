import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";

/**
 * A loaded theme document together with its opaque server concurrency
 * token. The revision is NOT the schema version; it must be echoed back on
 * save so a stale write is rejected (doc §9 provider contract).
 */
export interface IThemeDocumentRevision {
  document: IThemeConfiguration;
  revision: string;
}