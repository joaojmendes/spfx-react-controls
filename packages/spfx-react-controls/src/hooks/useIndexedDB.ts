import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLogging } from './useLogging';
import type {
  IUseIndexedDBCacheOptions,
  IUseIndexedDBCacheReturn,
  IUseCachedDataReturn,
} from '../models/IUseIndexedDB';

export type { IUseIndexedDBCacheReturn, IUseCachedDataReturn } from '../models/IUseIndexedDB';

const DATABASE_NAME = 'spfx-react-controls-cache';
const DATABASE_VERSION = 1;
const CACHE_STORE_NAME = 'cache';
const MILLISECONDS_PER_MINUTE = 60_000;

interface ICacheEntry<T> {
  key: string;
  value: T;
  expiresAt?: number;
}

let databasePromise: Promise<IDBDatabase> | undefined;

const createIndexedDBError = (operation: string, error?: DOMException | null): Error =>
  error ?? new Error(`IndexedDB ${operation} failed`);

const openDatabase = (): Promise<IDBDatabase> => {
  if (databasePromise) {
    return databasePromise;
  }

  const pendingDatabase = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser'));
      return;
    }

    let request: IDBOpenDBRequest;
    let isBlocked = false;

    try {
      request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    } catch (error) {
      reject(error instanceof Error ? error : new Error('Unable to open IndexedDB'));
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(CACHE_STORE_NAME)) {
        database.createObjectStore(CACHE_STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      const database = request.result;

      if (isBlocked) {
        database.close();
        return;
      }

      database.onversionchange = () => {
        database.close();
        if (databasePromise === pendingDatabase) {
          databasePromise = undefined;
        }
      };
      resolve(database);
    };

    request.onerror = () => reject(createIndexedDBError('open', request.error));
    request.onblocked = () => {
      isBlocked = true;
      reject(new Error('IndexedDB open request is blocked by another connection'));
    };
  });

  databasePromise = pendingDatabase;
  void pendingDatabase.catch(() => {
    if (databasePromise === pendingDatabase) {
      databasePromise = undefined;
    }
  });

  return pendingDatabase;
};

const readEntry = async <T>(
  key: string,
  deleteExpiredOnRead: boolean,
): Promise<ICacheEntry<T> | undefined> => {
  const database = await openDatabase();

  return new Promise<ICacheEntry<T> | undefined>((resolve, reject) => {
    const transaction = database.transaction(
      CACHE_STORE_NAME,
      deleteExpiredOnRead ? 'readwrite' : 'readonly',
    );
    const objectStore = transaction.objectStore(CACHE_STORE_NAME);
    const request: IDBRequest<ICacheEntry<T> | undefined> = objectStore.get(key);
    let entry: ICacheEntry<T> | undefined;

    request.onsuccess = () => {
      const cachedEntry = request.result;
      if (cachedEntry?.expiresAt !== undefined && Date.now() >= cachedEntry.expiresAt) {
        if (deleteExpiredOnRead) objectStore.delete(key);
        return;
      }

      entry = cachedEntry;
    };

    transaction.oncomplete = () => resolve(entry);
    transaction.onerror = () => reject(createIndexedDBError('read', transaction.error));
    transaction.onabort = () => reject(createIndexedDBError('read', transaction.error));
  });
};

const executeWrite = async (
  operationName: string,
  operation: (objectStore: IDBObjectStore) => void,
): Promise<void> => {
  const database = await openDatabase();

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(CACHE_STORE_NAME, 'readwrite');

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(createIndexedDBError(operationName, transaction.error));
    transaction.onabort = () => reject(createIndexedDBError(operationName, transaction.error));

    try {
      operation(transaction.objectStore(CACHE_STORE_NAME));
    } catch (error) {
      reject(error instanceof Error ? error : new Error(`IndexedDB ${operationName} failed`));
      transaction.abort();
    }
  });
};

const writeEntry = async <T>(
  key: string,
  value: T,
  expirationInMinutes?: number,
  maxAgeMs?: number,
): Promise<void> => {
  const entry: ICacheEntry<T> = {
    key,
    value,
    expiresAt: expirationInMinutes !== undefined
      ? Date.now() + expirationInMinutes * MILLISECONDS_PER_MINUTE
      : maxAgeMs !== undefined
        ? Date.now() + maxAgeMs
        : undefined,
  };

  await executeWrite('write', (objectStore) => {
    objectStore.put(entry);
  });
};

const removeEntry = async (key: string): Promise<void> => {
  await executeWrite('remove', (objectStore) => {
    objectStore.delete(key);
  });
};

const clearEntries = async (): Promise<void> => {
  await executeWrite('clear', (objectStore) => {
    objectStore.clear();
  });
};

/** Deletes every entry whose expiration has passed (source-widget sweep). */
const sweepExpiredEntries = async (): Promise<void> => {
  const database = await openDatabase();

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(CACHE_STORE_NAME, 'readwrite');
    const objectStore = transaction.objectStore(CACHE_STORE_NAME);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(createIndexedDBError('sweep', transaction.error));
    transaction.onabort = () => reject(createIndexedDBError('sweep', transaction.error));

    const request = objectStore.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) {
        return;
      }
      const entry = cursor.value as ICacheEntry<unknown> | undefined;
      if (entry?.expiresAt !== undefined && Date.now() >= entry.expiresAt) {
        void cursor.delete();
      }
      void cursor.continue();
    };
  });
};

/** Hook for IndexedDB-backed caching with optional expiration. */
export const useIndexedDBCache = <T = unknown>(
  { deleteExpiredOnRead = true, maxAgeMs }: IUseIndexedDBCacheOptions = {},
): IUseIndexedDBCacheReturn<T> => {
  const { warn, error: logError } = useLogging();

  // Source-widget parity: entries age out through a mount-time sweep while
  // `deleteExpiredOnRead: false` keeps reading them until then.
  useEffect(() => {
    if (maxAgeMs === undefined || deleteExpiredOnRead) {
      return;
    }
    sweepExpiredEntries().catch((error: unknown) => {
      logError('Error sweeping expired cache entries:', error instanceof Error ? error : undefined);
    });
  }, [deleteExpiredOnRead, logError, maxAgeMs]);

  const getCachedData = useCallback(async (key: string): Promise<T | undefined> => {
    try {
      return (await readEntry<T>(key, deleteExpiredOnRead))?.value;
    } catch (error) {
      logError('Error reading from IndexedDB cache:', error instanceof Error ? error : undefined);
      return undefined;
    }
  }, [deleteExpiredOnRead, logError]);

  const setCachedData = useCallback(async (
    key: string,
    value: T,
    expirationInMinutes?: number,
  ): Promise<void> => {
    try {
      await writeEntry(key, value, expirationInMinutes, maxAgeMs);
    } catch (error) {
      logError('Error writing to IndexedDB cache:', error instanceof Error ? error : undefined);
      warn('IndexedDB cache write failed — storage may be full or unavailable');
    }
  }, [logError, warn, maxAgeMs]);

  const removeCachedData = useCallback(async (key: string): Promise<void> => {
    try {
      await removeEntry(key);
    } catch (error) {
      logError('Error removing from IndexedDB cache:', error instanceof Error ? error : undefined);
    }
  }, [logError]);

  const clearCache = useCallback(async (): Promise<void> => {
    try {
      await clearEntries();
    } catch (error) {
      logError('Error clearing IndexedDB cache:', error instanceof Error ? error : undefined);
    }
  }, [logError]);

  // Stable identity: consumers depend on these callbacks (the data hook
  // memoizes loads on the cache), so the returned object must not change
  // when the underlying callbacks do not.
  return useMemo(
    () => ({
      getCachedData,
      setCachedData,
      removeCachedData,
      clearCache,
    }),
    [getCachedData, setCachedData, removeCachedData, clearCache],
  );
};

/** Hook for caching asynchronously fetched data in IndexedDB. */
export const useCachedData = <T = unknown>(
  key: string,
  fetcher: () => Promise<T>,
  expirationInMinutes?: number,
): IUseCachedDataReturn<T> => {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | undefined>(undefined);
  const { getCachedData, setCachedData } = useIndexedDBCache<T>();

  useEffect(() => {
    let mounted = true;

    const loadData = async (): Promise<void> => {
      try {
        const cached = await getCachedData(key);

        if (cached !== undefined && mounted) {
          setData(cached);
          setLoading(false);
          return;
        }

        const freshData = await fetcher();

        if (mounted) {
          setData(freshData);
          await setCachedData(key, freshData, expirationInMinutes);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError : new Error(String(loadError)));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      mounted = false;
    };
  }, [key]);

  return { data, loading, error };
};
