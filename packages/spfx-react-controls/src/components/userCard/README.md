# Functional Jotai User Profile Runtime

A provider-free, class-free Microsoft Graph user-profile implementation for React applications that render many `UserCard` components.

The implementation keeps the existing API:

```tsx
const { user, loading, error, refetch } =
  useUserProfile(userId, context);
```

Existing cards can continue using:

```tsx
<UserCard userId={userId} context={context} />
```

No application-level `UserProfileProvider` is required.

## Goals

This implementation is designed for applications where:

- `useUserProfile()` is called once per `UserCard`.
- Many cards may mount at the same time.
- Lists may be virtualized.
- Existing applications cannot be changed to add a provider.
- User profile, presence, and photo data must be cached.
- Missing photos must not trigger direct `/photo/$value` 404 requests.
- Only one polling process should exist per Graph client.
- Presence polling must never clear profile photos.

## Architecture

```text
UserCard A ── useUserProfile(userA, context) ── userA atom
UserCard B ── useUserProfile(userB, context) ── userB atom
UserCard C ── useUserProfile(userA, context) ── userA atom
                         │
                         ▼
              Shared functional runtime
                         │
       ┌─────────────────┼─────────────────┐
       │                 │                 │
 Profile batch queue  Presence queue   Photo downloads
       │                 │                 │
   POST /$batch       POST presence     GET photo/$value
```

Every card using the same `graphClient` object shares:

- one Jotai store;
- one atom per user;
- one profile batching queue;
- one presence queue;
- one presence polling interval;
- one profile/photo/presence cache.

## Files

```text
src/
├── userProfileTypes.ts
├── userProfileRuntime.ts
├── useUserProfile.ts
└── UserCard.tsx
```

## Dependency

Install Jotai v2:

```bash
npm install jotai
```

The implementation uses `atom`, `createStore`, `getDefaultStore`, and `useAtomValue`.

## Why no React provider is required

The runtime creates an explicit Jotai store:

```ts
const store = createStore();
```

The hook subscribes using that store:

```ts
const state = useAtomValue(profileAtom, {
  store: runtime?.store ?? defaultStore,
});
```

Because the store is passed directly to `useAtomValue`, the atom does not depend on a React `<Provider>`. This preserves compatibility with applications that cannot be modified to wrap their component trees.

## Shared runtime per Graph client

The registry uses a `WeakMap`:

```ts
const runtimesByGraphClient = new WeakMap<
  object,
  IUserProfileRuntime
>();
```

Runtime lookup:

```ts
export const getUserProfileRuntime = (
  graphClient: IUserProfileGraphClient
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
```

### Why `WeakMap`

- Different Graph clients do not share cache data.
- Different tenants remain isolated.
- The registry does not keep a Graph client alive by itself.
- Existing applications do not need a generated cache key.
- Cards using the same Graph client automatically share one runtime.

The `graphClient` object must be stable. Do not create a new Graph client object during every render, or each instance will receive a separate runtime, cache, and timer.

## Per-user Jotai atoms

Each user gets a dedicated atom:

```ts
const profileAtoms = new Map<
  string,
  PrimitiveAtom<IUserProfileState>
>();
```

Atoms are created lazily:

```ts
const getProfileAtom = (
  userKey: string
): PrimitiveAtom<IUserProfileState> => {
  const existing = profileAtoms.get(userKey);

  if (existing) {
    return existing;
  }

  const profileAtom = atom<IUserProfileState>(
    EMPTY_USER_PROFILE_STATE
  );

  profileAtoms.set(userKey, profileAtom);
  return profileAtom;
};
```

Benefits:

- Updating user A does not update user B.
- Only cards subscribed to user A rerender.
- Multiple cards showing user A share the same atom.
- A large list is not stored in one large state object.
- Presence and photo updates remain localized.

## Hook behavior

The hook remains backward-compatible:

```ts
export const useUserProfile = (
  userId: string | undefined,
  providedContext?: BaseComponentContext
)
```

It resolves the context:

```ts
const context = providedContext ?? contextFromProvider;
```

It resolves the shared runtime:

```ts
const runtime = useMemo(
  () =>
    graphClient
      ? getUserProfileRuntime(graphClient)
      : undefined,
  [graphClient]
);
```

It obtains the user atom:

```ts
const profileAtom = useMemo(
  () =>
    runtime && userId
      ? runtime.getProfileAtom(userId)
      : emptyProfileAtom,
  [runtime, userId]
);
```

It registers the mounted card:

```ts
useEffect(() => {
  if (!runtime || !userId) {
    return;
  }

  return runtime.registerUser(userId);
}, [runtime, userId]);
```

The hook itself does not create a timer, call Graph directly, or own a separate cache.

## Reference counting

The runtime tracks mounted cards:

```ts
const referenceCounts = new Map<string, number>();
```

On mount:

```ts
const count = referenceCounts.get(userKey) ?? 0;
referenceCounts.set(userKey, count + 1);
```

On unmount:

```ts
if (currentCount <= 1) {
  referenceCounts.delete(userKey);
} else {
  referenceCounts.set(userKey, currentCount - 1);
}
```

The same user may appear in several cards. Unmounting one card must not mark the user as invisible while another card still displays the same user. Reference counts also determine which users participate in presence polling.

## Initial profile batching

Mounted cards add user IDs to:

```ts
const pendingProfileKeys = new Set<string>();
```

The runtime waits briefly:

```ts
const BATCH_FLUSH_DELAY = 20;
```

```ts
batchFlushTimer = setTimeout(() => {
  batchFlushTimer = undefined;
  void flushPendingProfiles();
}, BATCH_FLUSH_DELAY);
```

A short delay lets cards mounted in the same React rendering burst share one Graph batch instead of each card creating an independent request.

## Microsoft Graph `$batch`

Each user requires two batch subrequests:

```http
GET /users/{id}
GET /users/{id}/photo
```

Constants:

```ts
const MAX_BATCH_SUBREQUESTS = 20;
const SUBREQUESTS_PER_USER = 2;

const MAX_USERS_PER_BATCH = Math.floor(
  MAX_BATCH_SUBREQUESTS / SUBREQUESTS_PER_USER
);
```

This allows ten users per batch.

Example:

```json
{
  "requests": [
    {
      "id": "user-0",
      "method": "GET",
      "url": "/users/USER_A?$select=id,displayName,givenName,surname,mail,userPrincipalName,jobTitle,department,officeLocation"
    },
    {
      "id": "photo-0",
      "method": "GET",
      "url": "/users/USER_A/photo"
    }
  ]
}
```

Responses are matched by request ID, not by response-array order.

## Why photo metadata is batched

The metadata endpoint is:

```http
GET /users/{id}/photo
```

It returns `200` when a photo exists and `404` when it does not.

The `404` remains an inner batch response. The browser sees the outer request:

```http
POST /$batch
```

The runtime requests `/photo/$value` only when metadata returns `200`.

## Photo binary loading

When Graph confirms a photo exists, the runtime calls:

```http
GET /users/{id}/photo/$value
```

The response is read as a `Blob`:

```ts
const blob = await graphClient.getBlob(
  `/users/${encodeURIComponent(userKey)}/photo/$value`
);
```

The Blob becomes an object URL:

```ts
const objectUrl = URL.createObjectURL(blob);
```

The URL is stored in the user atom:

```ts
updateUser(userKey, user => ({
  ...user,
  userPhoto: objectUrl,
}));
```

## Why Blob URLs instead of base64

Blob URLs avoid:

- base64 conversion work;
- base64 size overhead;
- large encoded strings in React state;
- unnecessary temporary memory allocations.

The atom stores only a short `blob:` URL.

## Photo download concurrency

The runtime limits simultaneous image requests:

```ts
const PHOTO_DOWNLOAD_CONCURRENCY = 6;
```

A bounded worker queue prevents many cards from creating dozens or hundreds of simultaneous photo downloads. This reduces connection pressure, memory spikes, and throttling bursts.

## Presence loading

Presence uses the bulk endpoint:

```http
POST /communications/getPresencesByUserId
```

The maximum group size is:

```ts
const MAX_PRESENCE_IDS_PER_REQUEST = 650;
```

Presence is not added to `$batch`, because doing so would consume a third subrequest per user and reduce the number of users per batch.

## Resolving user IDs

The card may receive an object ID or UPN. After loading the profile, the runtime stores the Graph directory object ID:

```ts
metadata.set(item.userKey, {
  graphUserId: userResponse.body.id,
  // ...
});
```

The bulk presence endpoint then uses the resolved object ID.

## Presence queue

The runtime maintains:

```ts
const pendingPresenceKeys = new Set<string>();
let presenceDrainPromise: Promise<void> | undefined;
```

The `Set` deduplicates users, and `presenceDrainPromise` guarantees that only one queue drain runs at a time. This prevents overlapping presence calls triggered by initial loads, polling, new card mounts, or manual refetches.

## Shared presence polling

Only one interval exists per runtime:

```ts
let presencePollingTimer:
  | ReturnType<typeof setInterval>
  | undefined;
```

It starts when the first card registers and stops after the last card unregisters.

Only mounted users are considered, and only stale presence is refreshed:

```ts
now - entry.presenceFetchedAt >=
  PRESENCE_CACHE_DURATION
```

For 100 mounted cards, the design produces 100 subscriptions, one runtime, one polling interval, and one bulk presence flow.

## Cache metadata

```ts
interface IUserMetadata {
  graphUserId?: string;
  hasPhoto: boolean;
  profileFetchedAt: number;
  photoFetchedAt: number;
  presenceFetchedAt: number;
  expiresAt: number;
}
```

Default durations:

```ts
const USER_CACHE_DURATION = 5 * 60 * 1000;
const PRESENCE_CACHE_DURATION = 2 * 60 * 1000;
```

Separate timestamps prevent presence refreshes from making old profile data appear fresh and keep photo/profile expiration independent from polling.

## Stale-while-revalidate

Profile expiration means “refresh this profile,” not “delete the current user and photo.”

```ts
const isProfileFresh = (
  userKey: string,
  now = Date.now()
): boolean => {
  const entry = metadata.get(userKey);
  return Boolean(entry && now < entry.expiresAt);
};
```

When stale, the runtime keeps the existing state while marking it as loading:

```ts
setState(userKey, current => ({
  ...current,
  loading: true,
  error: undefined,
}));
```

This keeps `current.user`, `current.user.userPhoto`, and `current.user.presence` rendered during background refresh.

Presence polling never clears profile or photo state.

## Photo URL lifecycle

The old object URL is retained until a replacement is ready. It is revoked when:

- a replacement photo is available;
- Graph confirms the user no longer has a photo;
- an expired user has no mounted cards.

If Graph returns no photo, the runtime sets:

```ts
userPhoto: undefined
```

Fluent UI then renders initials or its default avatar.

## Expired orphan cleanup

Expired entries are removed only when no cards display them:

```ts
if (
  !entry ||
  now < entry.expiresAt ||
  referenceCounts.has(userKey)
) {
  return;
}
```

Then the runtime revokes the Blob URL and removes metadata and the atom.

## Duplicate request protection

Profile requests use:

```ts
const profileKeysInFlight = new Set<string>();
```

Both profile and presence queues use `Set`, so duplicate user IDs are naturally deduplicated. The unregister callback is idempotent to prevent double reference-count decrements.

## Error handling

For an outer batch failure, preserve existing data:

```ts
setState(userKey, current => ({
  ...current,
  loading: false,
  error: normalizedError,
}));
```

For an individual user subrequest failure during refresh, also preserve the existing user and photo:

```ts
setState(item.userKey, current => ({
  ...current,
  loading: false,
  error: new Error(
    `Unable to retrieve user "${item.userKey}". ` +
    `Graph status: ${userResponse?.status ?? 'missing'}.`
  ),
}));
```

A failed photo download should log a warning and retain the existing avatar.

## UserCard improvements

The card keeps:

```ts
useUserProfile(userId, context);
```

Additional fixes:

- use `berightback`, not `berighback`;
- do not create `LivePersona` with an empty UPN;
- remove `JSON.stringify` comparisons from the custom `React.memo` comparator;
- let Jotai updates rerender only the affected user card.

## Expected request flow

For 25 cards mounting together:

```text
1. All hooks resolve the same runtime.
2. Each card subscribes to its own user atom.
3. User IDs enter the profile queue.
4. After 20 ms, IDs are divided into 10 + 10 + 5.
5. Three POST /$batch requests are sent.
6. Each batch contains profile and photo metadata requests.
7. Users with photo metadata 200 enter the photo queue.
8. Up to six photo binaries download concurrently.
9. Resolved object IDs enter the presence queue.
10. One getPresencesByUserId request retrieves presence.
11. Each user atom updates independently.
12. Only affected cards rerender.
13. One shared timer later refreshes stale presence.
14. Profile expiration triggers background refresh without clearing photos.
```

## Graph client contract

```ts
export interface IUserProfileGraphClient {
  post<TResponse>(
    path: string,
    body: unknown
  ): Promise<TResponse>;

  getBlob(
    path: string
  ): Promise<Blob | undefined>;
}
```

If your wrapper has a different `post()` signature, adapt the two POST calls in `userProfileRuntime.ts`.

Microsoft Graph JavaScript SDK equivalents:

```ts
client.api('/$batch').post({ requests });
```

```ts
client
  .api('/communications/getPresencesByUserId')
  .post({ ids });
```

## Typical permissions

Choose the least-privileged permissions supported by your authentication model. Typical permissions include:

```text
User.ReadBasic.All or User.Read.All
Presence.Read.All
ProfilePhoto.Read.All
```

## Known limitations and possible improvements

### Photo ETag support

The current implementation may download a photo again whenever the profile refreshes. A future version can store the photo metadata ETag and retrieve `$value` only when the ETag changes.

### Retry and throttling

Batch subrequests can return `429`. A production retry layer should inspect individual response statuses, honor `Retry-After`, retry only failed subrequests, and use backoff.

### Cross-bundle sharing

The `WeakMap` registry is module-scoped. Independent application bundles that each include their own copy of the library may create separate runtimes. A versioned `globalThis` registry could share runtimes across bundles, but requires lifecycle and compatibility controls.

### Cleanup scheduling

An expired, unmounted entry is cleaned during later runtime activity. A low-frequency shared cleanup timer could make cleanup more deterministic. It must be runtime-level, never one timer per card.

## Summary

The implementation is optimized for a hook that runs once per card while expensive work remains shared.

It provides:

- no classes;
- no provider requirement;
- backward-compatible usage;
- one runtime per Graph client;
- one Jotai atom per user;
- grouped `$batch` profile requests;
- hidden inner missing-photo 404 responses;
- bounded photo downloads;
- one bulk presence queue;
- one shared polling timer;
- reference-counted mounted users;
- stale-while-revalidate profile refresh;
- photos that remain visible during polling;
- localized rerenders.
