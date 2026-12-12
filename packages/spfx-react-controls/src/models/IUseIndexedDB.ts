export interface IUseIndexedDBCacheOptions {
  /**
   * Delete expired entries while reading. Defaults to `true`.
   *
   * Pass `false` with `maxAgeMs` to reproduce the migrated widgets'
   * retention semantics: entries age out only via the mount-time sweep and
   * are still served until then.
   */
  deleteExpiredOnRead?: boolean;
  /**
   * Maximum entry age in **milliseconds** (source-widget semantics, e.g.
   * the 2-hour organization-chart retention). Entries older than this are
   * swept on mount. Entries written through `setCachedData` without an
   * explicit `expirationInMinutes` inherit this age limit.
   */
  maxAgeMs?: number;
}

export interface IUseIndexedDBCacheReturn<T> {
  /**
   * Retrieve a cached value by key.
   * @param key - Cache entry key.
   * @returns The cached value, or `undefined` if not found or expired.
   */
  getCachedData: (key: string) => Promise<T | undefined>;
  /**
   * Persist a value in the cache.
   * @param key - Cache entry key.
   * @param value - Value to cache.
   * @param expirationInMinutes - Time-to-live in minutes. Omit to cache
   * indefinitely, or until the instance `maxAgeMs` retention applies.
   */
  setCachedData: (key: string, value: T, expirationInMinutes?: number) => Promise<void>;
  /**
   * Remove a single entry from the cache.
   * @param key - Cache entry key to remove.
   */
  removeCachedData: (key: string) => Promise<void>;
  /** Delete all entries from the IndexedDB cache. */
  clearCache: () => Promise<void>;
}

export interface IUseCachedDataReturn<T> {
  /** The fetched (and cached) data, or `undefined` while loading or on error. */
  data: T | undefined;
  /** `true` while the fetcher is running for the first time or after a cache miss. */
  loading: boolean;
  /** Error thrown by the fetcher, or `undefined` on success. */
  error: Error | undefined;
}
