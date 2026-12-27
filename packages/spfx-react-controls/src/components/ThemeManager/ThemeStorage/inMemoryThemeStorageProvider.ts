import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import { validateThemeConfiguration } from "../../ThemeFoundation/validateThemeConfiguration";
import type { IThemeDocumentKey } from "./IThemeDocumentKey";
import type { IThemeStorageCapabilities } from "./IThemeStorageCapabilities";
import type { IThemeStorageProvider } from "./IThemeStorageProvider";
import type { IThemeStorageResult } from "./IThemeStorageResult";

interface IMemoryEntry {
  document: IThemeConfiguration;
  revision: number;
}

interface IInMemoryThemeStorageOptions {
  /** Rights granted to the simulated user; defaults to full read/edit. */
  capabilities?: Partial<IThemeStorageCapabilities>;
  /** Simulated transport failures keyed by operation, applied once each. */
  failures?: {
    load?: number;
    create?: number;
    save?: number;
  };
  /** Initial stored documents (e.g. to simulate a pre-existing theme). */
  documents?: Record<string, IThemeConfiguration>;
}

const ok = (capabilities: Partial<IThemeStorageCapabilities> | undefined, field: keyof IThemeStorageCapabilities): boolean =>
  capabilities?.[field] ?? true;

const mapKey = (key: IThemeDocumentKey): string => key.applicationId;

const absent = (): IThemeStorageResult => ({ absent: true });

const failure = (
  code: NonNullable<IThemeStorageResult["error"]>["code"],
  message: string,
  status?: number,
): IThemeStorageResult => ({ error: { code, message, status } });

/**
 * In-memory IThemeStorageProvider for tests and the non-SharePoint
 * showcase. Semantics mirror the SharePoint contract: create is
 * create-if-absent, save is conditional on the expected revision and a
 * stale save is rejected with `conflict` leaving the stored document
 * intact. Revisions are monotonic per document ("r1", "r2", ...).
 *
 * Options let tests simulate forbidden/throttled/unavailable responses.
 */
export const createInMemoryThemeStorageProvider = (
  options: IInMemoryThemeStorageOptions = {},
): IThemeStorageProvider & {
  /** Test helper: stored revision of a document, if any. */
  getRevision(applicationId: string): string | undefined;
} => {
  const store = new Map<string, IMemoryEntry>();
  const pending = {
    load: options.failures?.load ?? 0,
    create: options.failures?.create ?? 0,
    save: options.failures?.save ?? 0,
  };

  for (const [applicationId, document] of Object.entries(options.documents ?? {})) {
    store.set(applicationId, { document, revision: 1 });
  }

  const consumeFailure = (op: "load" | "create" | "save"): IThemeStorageResult | undefined => {
    if (pending[op] <= 0) return undefined;
    pending[op] -= 1;
    return op === "load"
      ? failure("unavailable", "Simulated network failure.", 0)
      : failure("throttled", "Simulated throttling.", 429);
  };

  return {
    async getCapabilities(_key: IThemeDocumentKey): Promise<IThemeStorageCapabilities> {
      return {
        canRead: ok(options.capabilities, "canRead"),
        canEdit: ok(options.capabilities, "canEdit"),
        canCreate: ok(options.capabilities, "canCreate"),
        canProvision: ok(options.capabilities, "canProvision"),
      };
    },

    async load(key: IThemeDocumentKey): Promise<IThemeStorageResult> {
      const simulated = consumeFailure("load");
      if (simulated) return simulated;
      const id = mapKey(key);
      if (!ok(options.capabilities, "canRead")) {
        return failure("forbidden", "You do not have access to this theme.", 403);
      }
      const entry = store.get(id);
      if (entry === undefined) return absent();
      return { revision: { document: entry.document, revision: `r${entry.revision}` } };
    },

    async create(key: IThemeDocumentKey, document: IThemeConfiguration): Promise<IThemeStorageResult> {
      const simulated = consumeFailure("create");
      if (simulated) return simulated;
      const id = mapKey(key);
      if (!ok(options.capabilities, "canCreate") || !ok(options.capabilities, "canEdit")) {
        return failure("forbidden", "You cannot create themes here.", 403);
      }
      if (store.has(id)) {
        return failure("conflict", "The theme already exists.", 409);
      }
      const validation = validateThemeConfiguration(document, JSON.stringify(document).length);
      if (validation.value === undefined) {
        return failure("invalidDocument", validation.error ?? "Invalid theme document.");
      }
      store.set(id, { document: validation.value, revision: 1 });
      return { revision: { document: validation.value, revision: "r1" } };
    },

    async save(
      key: IThemeDocumentKey,
      document: IThemeConfiguration,
      expectedRevision: string,
    ): Promise<IThemeStorageResult> {
      const simulated = consumeFailure("save");
      if (simulated) return simulated;
      const id = mapKey(key);
      if (!ok(options.capabilities, "canEdit")) {
        return failure("forbidden", "You cannot edit this theme.", 403);
      }
      const entry = store.get(id);
      if (entry === undefined) {
        return failure("notFound", "The theme document does not exist.", 404);
      }
      if (expectedRevision !== `r${entry.revision}`) {
        return failure("conflict", "The theme changed since it was loaded.", 412);
      }
      const validation = validateThemeConfiguration(document, JSON.stringify(document).length);
      if (validation.value === undefined) {
        return failure("invalidDocument", validation.error ?? "Invalid theme document.");
      }
      const revision = entry.revision + 1;
      store.set(id, { document: validation.value, revision });
      return { revision: { document: validation.value, revision: `r${revision}` } };
    },

    getRevision(applicationId: string): string | undefined {
      const entry = store.get(applicationId);
      return entry === undefined ? undefined : `r${entry.revision}`;
    },
  };
};