import { atom, createStore, type PrimitiveAtom } from "jotai";
import type { Presence, User } from "@microsoft/microsoft-graph-types";

import {
  EMPTY_USER_PROFILE_STATE,
  type IUserInfo,
  type IUserProfileState,
} from "./userProfileTypes";
import { DELAY_TO_CHECK_PRESENCE } from "./constants";

export interface IUserProfileGraphClient {
  post<TResponse>(path: string, body: unknown): Promise<TResponse>;

  getBlob(path: string): Promise<Blob | undefined>;
}

interface IGraphBatchRequest {
  id: string;
  method: "GET";
  url: string;
}

interface IGraphBatchItem<TBody = unknown> {
  id: string;
  status: number;
  headers?: Record<string, string>;
  body?: TBody;
}

interface IGraphBatchResponse {
  responses: Array<IGraphBatchItem>;
}

interface IPresenceCollectionResponse {
  value?: Presence[];
}

interface IUserMetadata {
  graphUserId?: string;
  hasPhoto: boolean;
  profileFetchedAt: number;
  photoFetchedAt: number;
  presenceFetchedAt: number;
  expiresAt: number;
}

export interface IUserProfileRuntime {
  store: ReturnType<typeof createStore>;

  getProfileAtom(userKey: string): PrimitiveAtom<IUserProfileState>;

  registerUser(userKey: string): () => void;

  refetchUser(userKey: string): Promise<void>;
}

const USER_CACHE_DURATION = 5 * 60 * 1000;
const PRESENCE_CACHE_DURATION = 2 * 60 * 1000;
const BATCH_FLUSH_DELAY = 20;
const MAX_BATCH_SUBREQUESTS = 20;
const SUBREQUESTS_PER_USER = 2;
const MAX_USERS_PER_BATCH = Math.floor(
  MAX_BATCH_SUBREQUESTS / SUBREQUESTS_PER_USER,
);
const MAX_PRESENCE_IDS_PER_REQUEST = 650;
const PHOTO_DOWNLOAD_CONCURRENCY = 6;

const DEFAULT_PRESENCE: Presence = {
  availability: "Offline",
  activity: "Offline",
};

const chunkArray = <T>(values: readonly T[], chunkSize: number): T[][] => {
  const chunks: T[][] = [];

  for (let index = 0; index < values.length; index += chunkSize) {
    chunks.push(values.slice(index, index + chunkSize));
  }

  return chunks;
};

const normalizeError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error));

const runWithConcurrency = async <T>(
  values: readonly T[],
  concurrency: number,
  worker: (value: T) => Promise<void>,
): Promise<void> => {
  const queue = [...values];

  const runners = Array.from(
    {
      length: Math.min(concurrency, queue.length),
    },
    async () => {
      while (queue.length > 0) {
        const value = queue.shift();

        if (value !== undefined) {
          await worker(value);
        }
      }
    },
  );

  await Promise.all(runners);
};

/**
 * Creates one closure-based runtime for one Graph client.
 *
 * No React provider and no classes are required.
 */
const createUserProfileRuntime = (
  graphClient: IUserProfileGraphClient,
): IUserProfileRuntime => {
  const store = createStore();

  const profileAtoms = new Map<string, PrimitiveAtom<IUserProfileState>>();

  const metadata = new Map<string, IUserMetadata>();
  const referenceCounts = new Map<string, number>();

  const pendingProfileKeys = new Set<string>();
  const profileKeysInFlight = new Set<string>();
  const pendingPresenceKeys = new Set<string>();

  let batchFlushTimer: ReturnType<typeof setTimeout> | undefined;

  let presencePollingTimer: ReturnType<typeof setInterval> | undefined;

  let presenceDrainPromise: Promise<void> | undefined;

  const getProfileAtom = (
    userKey: string,
  ): PrimitiveAtom<IUserProfileState> => {
    const existing = profileAtoms.get(userKey);

    if (existing) {
      return existing;
    }

    const profileAtom = atom<IUserProfileState>(EMPTY_USER_PROFILE_STATE);

    if (
      typeof process !== "undefined" &&
      process.env.NODE_ENV !== "production"
    ) {
      profileAtom.debugLabel = `userProfile:${userKey}`;
    }

    profileAtoms.set(userKey, profileAtom);

    return profileAtom;
  };

  const getState = (userKey: string): IUserProfileState =>
    store.get(getProfileAtom(userKey));

  const setState = (
    userKey: string,
    updater:
      | IUserProfileState
      | ((current: IUserProfileState) => IUserProfileState),
  ): void => {
    const profileAtom = getProfileAtom(userKey);

    if (typeof updater === "function") {
      store.set(profileAtom, updater(store.get(profileAtom)));
      return;
    }

    store.set(profileAtom, updater);
  };

  const updateUser = (
    userKey: string,
    updater: (user: IUserInfo) => IUserInfo,
  ): void => {
    const current = getState(userKey);

    if (!current.user) {
      return;
    }

    setState(userKey, {
      ...current,
      user: updater(current.user),
    });
  };

  const revokePhoto = (userKey: string): void => {
    const photo = getState(userKey).user?.userPhoto;

    if (photo?.startsWith("blob:")) {
      URL.revokeObjectURL(photo);
    }
  };

  /**
   * Profile expiration means "refresh this profile", not "remove it".
   *
   * Keeping the existing atom value implements stale-while-revalidate:
   * the current name, photo and presence remain visible while Graph is
   * refreshing the profile in the background.
   */
  const isProfileFresh = (userKey: string, now = Date.now()): boolean => {
    const entry = metadata.get(userKey);

    return Boolean(entry && now < entry.expiresAt);
  };

  /**
   * Expired entries are removed only after no mounted UserCard references
   * them. Presence polling must never call this function.
   */
  const cleanupExpiredOrphan = (userKey: string, now = Date.now()): void => {
    const entry = metadata.get(userKey);

    if (!entry || now < entry.expiresAt || referenceCounts.has(userKey)) {
      return;
    }

    revokePhoto(userKey);
    metadata.delete(userKey);
    profileAtoms.delete(userKey);
  };

  const cleanupExpiredOrphans = (): void => {
    const now = Date.now();

    for (const userKey of metadata.keys()) {
      cleanupExpiredOrphan(userKey, now);
    }
  };

  const downloadPhotos = async (userKeys: readonly string[]): Promise<void> => {
    await runWithConcurrency(
      userKeys,
      PHOTO_DOWNLOAD_CONCURRENCY,
      async (userKey) => {
        try {
          const blob = await graphClient.getBlob(
            `/users/${encodeURIComponent(userKey)}/photo/$value`,
          );

          if (!blob) {
            return;
          }

          const objectUrl = URL.createObjectURL(blob);
          const current = getState(userKey);

          if (!current.user) {
            URL.revokeObjectURL(objectUrl);
            return;
          }

          const previousPhoto = current.user.userPhoto;

          if (
            previousPhoto?.startsWith("blob:") &&
            previousPhoto !== objectUrl
          ) {
            URL.revokeObjectURL(previousPhoto);
          }

          updateUser(userKey, (user) => ({
            ...user,
            userPhoto: objectUrl,
          }));
        } catch (error) {
          /*
           * Photo metadata existed, but the binary can disappear between
           * requests. Keep Fluent UI's initials/default avatar.
           */
          console.warn(`Unable to download photo for "${userKey}".`, error);
        }
      },
    );
  };

  const drainPresenceQueue = async (): Promise<void> => {
    while (pendingPresenceKeys.size > 0) {
      const requestedKeys = Array.from(pendingPresenceKeys);

      pendingPresenceKeys.clear();

      const graphIdToUserKeys = new Map<string, string[]>();

      for (const userKey of requestedKeys) {
        const graphUserId = metadata.get(userKey)?.graphUserId;

        if (!graphUserId) {
          continue;
        }

        const keys = graphIdToUserKeys.get(graphUserId) ?? [];

        keys.push(userKey);
        graphIdToUserKeys.set(graphUserId, keys);
      }

      const graphUserIds = Array.from(graphIdToUserKeys.keys());

      for (const graphIdGroup of chunkArray(
        graphUserIds,
        MAX_PRESENCE_IDS_PER_REQUEST,
      )) {
        try {
          const response = await graphClient.post<IPresenceCollectionResponse>(
            "/communications/getPresencesByUserId",
            {
              ids: graphIdGroup,
            },
          );

          const fetchedAt = Date.now();

          for (const presence of response.value ?? []) {
            if (!presence.id) {
              continue;
            }

            const matchingKeys = graphIdToUserKeys.get(presence.id) ?? [];

            for (const userKey of matchingKeys) {
              const entry = metadata.get(userKey);

              if (!entry) {
                continue;
              }

              metadata.set(userKey, {
                ...entry,
                presenceFetchedAt: fetchedAt,
              });

              updateUser(userKey, (user) => ({
                ...user,
                presence,
              }));
            }
          }
        } catch (error) {
          console.warn("Unable to refresh user presence.", error);
        }
      }
    }
  };

  const queuePresenceRefresh = async (
    userKeys: readonly string[],
  ): Promise<void> => {
    for (const userKey of userKeys) {
      if (metadata.get(userKey)?.graphUserId) {
        pendingPresenceKeys.add(userKey);
      }
    }

    if (pendingPresenceKeys.size === 0) {
      return;
    }

    if (!presenceDrainPromise) {
      presenceDrainPromise = drainPresenceQueue().finally(() => {
        presenceDrainPromise = undefined;
      });
    }

    await presenceDrainPromise;

    if (pendingPresenceKeys.size > 0) {
      await queuePresenceRefresh([]);
    }
  };

  const loadUserGroup = async (
    userKeys: readonly string[],
    force: boolean,
  ): Promise<void> => {
    const keysToLoad = userKeys.filter((userKey) => {
      if (profileKeysInFlight.has(userKey)) {
        return false;
      }

      return force || !isProfileFresh(userKey);
    });

    if (keysToLoad.length === 0) {
      return;
    }

    for (const userKey of keysToLoad) {
      profileKeysInFlight.add(userKey);

      setState(userKey, (current) => ({
        ...current,
        loading: true,
        error: undefined,
      }));
    }

    try {
      const indexedUsers = keysToLoad.map((userKey, index) => ({
        userKey,
        userRequestId: `user-${index}`,
        photoRequestId: `photo-${index}`,
      }));

      const requests: IGraphBatchRequest[] = indexedUsers.flatMap((item) => {
        const encodedUserKey = encodeURIComponent(item.userKey);

        return [
          {
            id: item.userRequestId,
            method: "GET" as const,
            url:
              `/users/${encodedUserKey}` +
              "?$select=id,displayName,givenName,surname," +
              "mail,userPrincipalName,jobTitle,department," +
              "officeLocation",
          },
          {
            id: item.photoRequestId,
            method: "GET" as const,
            url: `/users/${encodedUserKey}/photo`,
          },
        ];
      });

      const batch = await graphClient.post<IGraphBatchResponse>("/$batch", {
        requests,
      });

      const now = Date.now();
      const keysWithPhoto: string[] = [];
      const loadedKeys: string[] = [];

      for (const item of indexedUsers) {
        const userResponse = batch.responses.find(
          (response) => response.id === item.userRequestId,
        ) as IGraphBatchItem<User> | undefined;

        const photoResponse = batch.responses.find(
          (response) => response.id === item.photoRequestId,
        );

        if (userResponse?.status !== 200 || !userResponse.body) {
          setState(item.userKey, {
            user: undefined,
            loading: false,
            error: new Error(
              `Unable to retrieve user "${item.userKey}". ` +
                `Graph status: ${userResponse?.status ?? "missing"}.`,
            ),
          });

          continue;
        }

        const previousState = getState(item.userKey);
        const previousMetadata = metadata.get(item.userKey);
        const previousPhoto = previousState.user?.userPhoto;
        const hasPhoto = photoResponse?.status === 200;

        if (
          photoResponse &&
          photoResponse.status !== 200 &&
          photoResponse.status !== 404
        ) {
          console.warn(
            `Photo metadata for "${item.userKey}" ` +
              `returned ${photoResponse.status}.`,
          );
        }

        if (!hasPhoto && previousPhoto?.startsWith("blob:")) {
          URL.revokeObjectURL(previousPhoto);
        }

        const user: IUserInfo = {
          ...userResponse.body,
          presence: previousState.user?.presence ?? DEFAULT_PRESENCE,
          userPhoto: hasPhoto ? previousPhoto : undefined,
        };

        metadata.set(item.userKey, {
          graphUserId: userResponse.body.id,
          hasPhoto,
          profileFetchedAt: now,
          photoFetchedAt: now,
          presenceFetchedAt: previousMetadata?.presenceFetchedAt ?? 0,
          expiresAt: now + USER_CACHE_DURATION,
        });

        setState(item.userKey, {
          user,
          loading: false,
        });

        loadedKeys.push(item.userKey);

        if (hasPhoto) {
          keysWithPhoto.push(item.userKey);
        }
      }

      await Promise.all([
        downloadPhotos(keysWithPhoto),
        queuePresenceRefresh(loadedKeys),
      ]);
    } catch (error) {
      const normalizedError = normalizeError(error);

      for (const userKey of keysToLoad) {
        setState(userKey, (current) => ({
          ...current,
          loading: false,
          error: normalizedError,
        }));
      }
    } finally {
      for (const userKey of keysToLoad) {
        profileKeysInFlight.delete(userKey);
      }
    }
  };

  const flushPendingProfiles = async (): Promise<void> => {
    cleanupExpiredOrphans();

    const queuedKeys = Array.from(pendingProfileKeys).filter((userKey) =>
      referenceCounts.has(userKey),
    );

    pendingProfileKeys.clear();

    for (const group of chunkArray(queuedKeys, MAX_USERS_PER_BATCH)) {
      await loadUserGroup(group, false);
    }
  };

  const scheduleProfileFlush = (): void => {
    if (batchFlushTimer) {
      return;
    }

    batchFlushTimer = setTimeout(() => {
      batchFlushTimer = undefined;
      void flushPendingProfiles();
    }, BATCH_FLUSH_DELAY);
  };

  const refreshVisiblePresences = async (): Promise<void> => {
    /*
     * Do not expire or clear profile atoms here. This function is presence-only.
     */
    const now = Date.now();

    const staleVisibleKeys = Array.from(referenceCounts.keys()).filter(
      (userKey) => {
        const entry = metadata.get(userKey);

        return (
          entry !== undefined &&
          now - entry.presenceFetchedAt >= PRESENCE_CACHE_DURATION
        );
      },
    );

    await queuePresenceRefresh(staleVisibleKeys);
  };

  const ensurePresencePolling = (): void => {
    if (presencePollingTimer) {
      return;
    }

    presencePollingTimer = setInterval(() => {
      void refreshVisiblePresences();
    }, DELAY_TO_CHECK_PRESENCE);
  };

  const stopPresencePolling = (): void => {
    if (!presencePollingTimer) {
      return;
    }

    clearInterval(presencePollingTimer);
    presencePollingTimer = undefined;
  };

  const registerUser = (userKey: string): (() => void) => {
    const count = referenceCounts.get(userKey) ?? 0;

    referenceCounts.set(userKey, count + 1);

    const now = Date.now();
    const profileIsFresh = isProfileFresh(userKey, now);

    if (!profileIsFresh && !profileKeysInFlight.has(userKey)) {
      pendingProfileKeys.add(userKey);
      scheduleProfileFlush();
    } else {
      const entry = metadata.get(userKey);

      if (entry && now - entry.presenceFetchedAt >= PRESENCE_CACHE_DURATION) {
        void queuePresenceRefresh([userKey]);
      }
    }

    ensurePresencePolling();

    let unregistered = false;

    return () => {
      if (unregistered) {
        return;
      }

      unregistered = true;

      const currentCount = referenceCounts.get(userKey) ?? 0;

      if (currentCount <= 1) {
        referenceCounts.delete(userKey);
        pendingProfileKeys.delete(userKey);

        /*
         * Now that no card uses this user, an expired profile and its blob URL
         * can be safely removed.
         */
        cleanupExpiredOrphan(userKey);
      } else {
        referenceCounts.set(userKey, currentCount - 1);
      }

      if (referenceCounts.size === 0) {
        stopPresencePolling();
      }
    };
  };

  const refetchUser = async (userKey: string): Promise<void> => {
    pendingProfileKeys.delete(userKey);

    if (profileKeysInFlight.has(userKey)) {
      return;
    }

    await loadUserGroup([userKey], true);
  };

  return {
    store,
    getProfileAtom,
    registerUser,
    refetchUser,
  };
};

/**
 * One runtime is shared automatically by every UserCard using the same
 * graphClient object. WeakMap prevents one tenant/client from sharing another
 * tenant/client's user cache.
 */
const runtimesByGraphClient = new WeakMap<object, IUserProfileRuntime>();

export const getUserProfileRuntime = (
  graphClient: IUserProfileGraphClient,
): IUserProfileRuntime => {
  const key = graphClient as object;
  const existing = runtimesByGraphClient.get(key);

  if (existing) {
    return existing;
  }

  const runtime = createUserProfileRuntime(graphClient);

  runtimesByGraphClient.set(key, runtime);

  return runtime;
};
