import * as React from "react";
import type { IThemeConfiguration } from "../../ThemeFoundation/IThemeConfiguration";
import type { IThemeDocumentKey } from "./IThemeDocumentKey";
import type { IThemeStorageCapabilities } from "./IThemeStorageCapabilities";
import type { IThemeStorageProvider } from "./IThemeStorageProvider";
import type { IThemeStorageResult } from "./IThemeStorageResult";
import type { IUseThemeStorageResult } from "./IUseThemeStorageResult";

interface IUseThemeStorageOptions {
  /** Persistence backend; when undefined the hook stays idle. */
  provider?: IThemeStorageProvider;
  /** Stable application id; the hook reloads when it changes. */
  key: IThemeDocumentKey;
}

const keyOf = (key: IThemeDocumentKey): string => key.applicationId;

/**
 * Owns the shared theme document lifecycle for one application: initial
 * load, capabilities, revision token and conditional save (doc §14.5/§14.6).
 * Stale responses are rejected (monotonic request ids), failures never
 * clear the last known configuration, and `save` never overwrites blindly:
 * a stale revision surfaces the provider's `conflict` error so the host can
 * keep the draft and offer a reload.
 */
export const useThemeStorage = (
  options: IUseThemeStorageOptions,
): IUseThemeStorageResult => {
  const { provider, key } = options;
  const applicationId = keyOf(key);

  // Normalize the key so consumers can pass a fresh object literal without
  // retriggering the load effect on every render.
  const stableKey = React.useMemo<IThemeDocumentKey>(
    () => ({ applicationId }),
    [applicationId],
  );

  const [configuration, setConfiguration] = React.useState<IThemeConfiguration | undefined>(undefined);
  const [capabilities, setCapabilities] = React.useState<IThemeStorageCapabilities | undefined>(undefined);
  const [revision, setRevision] = React.useState<string | undefined>(undefined);
  // Mirrors the revision state so `save` always conditions on the freshest
  // token, even for back-to-back calls within one render cycle.
  const revisionRef = React.useRef<string | undefined>(undefined);
  const [isLoading, setIsLoading] = React.useState<boolean>(provider !== undefined);
  const [error, setError] = React.useState<IThemeStorageResult["error"]>(undefined);

  // Load generation: invalidated by reloads/key changes/unmount so stale
  // loads are dropped. Saves do not bump it — a save's own state updates
  // must not be discarded as stale.
  const loadGenerationRef = React.useRef(0);
  const mountedRef = React.useRef(true);

  const reload = React.useCallback(async (): Promise<void> => {
    if (provider === undefined) return;
    const requestId = ++loadGenerationRef.current;
    setIsLoading(true);
    const [loaded, caps] = await Promise.all([
      provider.load(stableKey),
      provider.getCapabilities(stableKey),
    ]);
    // Reject stale responses from a previous applicationId/reload.
    if (requestId !== loadGenerationRef.current || !mountedRef.current) return;
    setCapabilities(caps);
    setIsLoading(false);
    if (loaded.error !== undefined) {
      setError(loaded.error);
      return;
    }
    setError(undefined);
    if (loaded.absent === true || loaded.revision === undefined) {
      setConfiguration(undefined);
      setRevision(undefined);
      revisionRef.current = undefined;
      return;
    }
    setConfiguration(loaded.revision.document);
    setRevision(loaded.revision.revision);
    revisionRef.current = loaded.revision.revision;
  }, [provider, stableKey]);

  React.useEffect(() => {
    mountedRef.current = true;
    void reload();
    return () => {
      // Invalidate in-flight loads when the key changes or unmounts.
      mountedRef.current = false;
      loadGenerationRef.current += 1;
    };
  }, [reload, applicationId]);

  const save = React.useCallback(
    async (document: IThemeConfiguration): Promise<IThemeStorageResult> => {
      if (provider === undefined) {
        return { error: { code: "unsupportedVersion", message: "No theme storage provider configured." } };
      }
      const expectedRevision = revisionRef.current;
      const result =
        expectedRevision === undefined
          ? await provider.create(stableKey, document)
          : await provider.save(stableKey, document, expectedRevision);
      if (!mountedRef.current) return result;
      if (result.revision !== undefined) {
        setConfiguration(result.revision.document);
        setRevision(result.revision.revision);
        revisionRef.current = result.revision.revision;
        setError(undefined);
      } else if (result.error !== undefined) {
        setError(result.error);
      }
      return result;
    },
    [provider, stableKey],
  );

  return { configuration, capabilities, revision, isLoading, error, reload, save };
};