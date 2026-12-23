import type { IThemeStorageErrorCode } from "./IThemeStorageErrorCode";

/**
 * Typed storage failure. `status` optionally carries the underlying HTTP
 * status (403/404/412/429) for diagnostics; `retryAfterMs` is populated
 * for throttling responses. Never contains secrets or tokens.
 */
export interface IThemeStorageError {
  code: IThemeStorageErrorCode;
  message: string;
  status?: number;
  retryAfterMs?: number;
}