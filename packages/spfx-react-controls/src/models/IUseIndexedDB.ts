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
   * @param expirationInMinutes - Time-to-live in minutes. Omit to cache indefinitely.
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
