import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import type { IThemeStorageCapabilities } from "./IThemeStorageCapabilities";
import type { IThemeStorageError } from "./IThemeStorageError";
import type { IThemeStorageResult } from "./IThemeStorageResult";

/**
 * State and actions of the shared theme document for the host application
 * (doc §14.5: explicit Save/Cancel semantics, draft preserved on failure).
 */
export interface IUseThemeStorageResult {
  /** Last successfully loaded/saved document; undefined while loading or when absent. */
  configuration?: IThemeConfiguration;
  /** Effective rights for the document; undefined until capabilities resolve. */
  capabilities?: IThemeStorageCapabilities;
  /** Concurrency token of the loaded document; undefined when absent. */
  revision?: string;
  /** True while the initial load or a reload is in flight. */
  isLoading: boolean;
  /** Last storage failure (load/save), if any; cleared on success. */
  error?: IThemeStorageError;
  /** Re-reads the document and its revision from the provider. */
  reload: () => Promise<void>;
  /**
   * Persists `document`: creates it when absent, otherwise conditionally
   * saves against the loaded revision. On conflict or failure the stored
   * state and the caller's draft are untouched and the typed error is
   * surfaced through `error` and the returned result.
   */
  save: (document: IThemeConfiguration) => Promise<IThemeStorageResult>;
}