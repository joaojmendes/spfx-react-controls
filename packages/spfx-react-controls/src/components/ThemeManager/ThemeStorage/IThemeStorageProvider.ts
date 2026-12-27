import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import type { IThemeDocumentKey } from "./IThemeDocumentKey";
import type { IThemeStorageCapabilities } from "./IThemeStorageCapabilities";
import type { IThemeStorageResult } from "./IThemeStorageResult";

/**
 * Framework-neutral persistence contract for shared theme documents
 * (doc §9 provider contract, §14.6). One implementation talks to
 * SharePoint through the Phase 5A-verified conditional write mechanism;
 * the in-memory implementation backs tests and the non-SharePoint
 * showcase. Implementations must never throw: every failure surfaces as
 * a typed `IThemeStorageError` inside the result.
 */
export interface IThemeStorageProvider {
  /** Effective rights of the current user for the document. */
  getCapabilities(key: IThemeDocumentKey): Promise<IThemeStorageCapabilities>;
  /**
   * Loads the stored document with its concurrency token, or reports
   * `absent` only when the document is confirmed missing.
   */
  load(key: IThemeDocumentKey): Promise<IThemeStorageResult>;
  /**
   * Creates the document when absent (create-if-absent, never
   * overwrites). Fails with `conflict` when it already exists.
   */
  create(key: IThemeDocumentKey, document: IThemeConfiguration): Promise<IThemeStorageResult>;
  /**
   * Conditional save: succeeds only when the stored revision still
   * equals `expectedRevision`; a stale write is rejected atomically with
   * `conflict` and leaves the stored content intact.
   */
  save(
    key: IThemeDocumentKey,
    document: IThemeConfiguration,
    expectedRevision: string,
  ): Promise<IThemeStorageResult>;
}