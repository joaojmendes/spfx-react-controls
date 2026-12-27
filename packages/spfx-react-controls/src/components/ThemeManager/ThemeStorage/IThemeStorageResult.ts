import type { IThemeDocumentRevision } from "./IThemeDocumentRevision";
import type { IThemeStorageError } from "./IThemeStorageError";

/**
 * Result envelope of every theme storage operation. Exactly one of
 * `revision`, `absent` or `error` is set:
 * - `revision`: success carrying the stored document and new revision;
 * - `absent`: the read confirmed the document does not exist (never used
 *   for permission/network/parse failures);
 * - `error`: typed failure; the caller preserves its draft.
 */
export interface IThemeStorageResult {
  revision?: IThemeDocumentRevision;
  absent?: boolean;
  error?: IThemeStorageError;
}