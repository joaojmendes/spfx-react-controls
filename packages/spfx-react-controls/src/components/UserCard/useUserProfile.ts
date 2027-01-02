import { useCallback, useEffect, useMemo, useState } from "react";
import { atom, getDefaultStore, useAtomValue } from "jotai";
import type { MSGraphClientV3 } from "@microsoft/sp-http";
import type { BaseComponentContext } from "@microsoft/sp-component-base";

import { useSPFxContext } from "../../spfx/useSPFxContext";
import { EMPTY_USER_PROFILE_STATE, type IUserInfo } from "./userProfileTypes";
import {
  getUserProfileRuntime,
  type IUserProfileGraphClient,
} from "./userProfileRuntime";

const emptyProfileAtom = atom(EMPTY_USER_PROFILE_STATE);

/*
 * This store is used only for the no-user/no-client empty atom.
 * Actual user atoms use the runtime's explicit store.
 */
const defaultStore = getDefaultStore();

/**
 * Bridges the SPFx `MSGraphClientV3` (obtained asynchronously from
 * `context.msGraphClientFactory`) to the narrow client surface the profile
 * runtime needs. Everything goes through the real Graph client — no adapter.
 */
function toRuntimeClient(client: MSGraphClientV3): IUserProfileGraphClient {
  return {
    post: async <TResponse,>(path: string, body: unknown): Promise<TResponse> =>
      client.api(path).post(body) as Promise<TResponse>,
    getBlob: async (path: string): Promise<Blob | undefined> => {
      const blob = await client.api(path).responseType("blob" as any).get();
      return (blob as Blob) ?? undefined;
    },
  };
}

/**
 * Hook that loads a user profile through the SPFx Graph client.
 *
 * Existing applications can keep:
 *
 *   useUserProfile(userId, context)
 *
 * No wrapper provider is required — pass the SPFx `BaseComponentContext` via
 * props or render inside `SPFxControlsProvider`.
 */
export const useUserProfile = (
  userId: string | undefined,
  providedContext?: BaseComponentContext,
): {
  user: IUserInfo | undefined;
  loading: boolean;
  error: Error | undefined;
  refetch: () => Promise<void>;
} => {
  const contextFromProvider = useSPFxContext();

  const context = providedContext ?? contextFromProvider;

  /*
   * The Graph client is acquired asynchronously from the SPFx factory (which
   * caches clients internally), so it lands in state once ready.
   */
  const needsGraph = Boolean(userId);
  const [graphClient, setGraphClient] = useState<MSGraphClientV3 | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    setGraphClient(undefined);

    if (context && needsGraph) {
      context.msGraphClientFactory.getClient("3")
        .then((client) => {
          if (mounted) {
            setGraphClient(client);
          }
        })
        .catch(() => {
          /* leave undefined — hook reports a non-loading empty state */
        });
    }

    return () => {
      mounted = false;
    };
  }, [context, needsGraph]);

  const runtime = useMemo(
    () => (graphClient ? getUserProfileRuntime(toRuntimeClient(graphClient)) : undefined),
    [graphClient],
  );

  const profileAtom = useMemo(
    () =>
      runtime && userId ? runtime.getProfileAtom(userId) : emptyProfileAtom,
    [runtime, userId],
  );

  /*
   * Explicit store selection is what makes this work without a React
   * <Provider>. All cards with the same Graph client use the same runtime
   * store, regardless of where they are rendered.
   */
  const state = useAtomValue(profileAtom, {
    store: runtime?.store ?? defaultStore,
  });

  useEffect(() => {
    if (!runtime || !userId) {
      return;
    }

    return runtime.registerUser(userId);
  }, [runtime, userId]);

  const refetch = useCallback(async (): Promise<void> => {
    if (!runtime || !userId) {
      return;
    }

    await runtime.refetchUser(userId);
  }, [runtime, userId]);

  return {
    user: state.user,
    loading: Boolean(userId && graphClient && state.loading),
    error: state.error,
    refetch,
  };
};
