import { useCallback } from 'react';
import { useIndexedDBCache } from '../../../hooks/useIndexedDB';

export interface ICacheManager {
  clearAllCaches: () => Promise<void>;
  orgCache: {
    getData: (key: string) => Promise<unknown>;
    setData: (key: string, data: unknown) => Promise<void>;
    deleteData: (key: string) => Promise<void>;
    clearAllCache: () => Promise<void>;
  };
}

export const useCacheManager = (): ICacheManager => {
  const orgCache = useIndexedDBCache<unknown>({ maxAgeMs: 2 * 60 * 60 * 1000 });

  const clearAllCaches = useCallback(async (): Promise<void> => {
    try {
      await orgCache.clearCache();
    } catch (error) {
      console.error('[CacheManager] Error clearing caches:', error);
      throw error;
    }
  }, [orgCache]);

  return {
    clearAllCaches,
    orgCache: {
      getData: orgCache.getCachedData,
      setData: orgCache.setCachedData,
      deleteData: orgCache.removeCachedData,
      clearAllCache: orgCache.clearCache,
    },
  };
};

export const CacheKeys = {
  userData: (userPrincipalName: string): string => 
    `user_${userPrincipalName}`,

  directReports: (userPrincipalName: string, page?: string): string => 
    `directReports_${userPrincipalName}_${page || 'initial'}`,

  peers: (userPrincipalName: string, page?: string): string => 
    `peers_${userPrincipalName}_${page || 'initial'}`,

  managers: (userPrincipalName: string): string => 
    `managers_${userPrincipalName}`,

  search: (query: string, filters?: string): string => 
    `search_${query}_${filters || 'none'}`,

  orgTree: (rootUserId: string, depth: number = 3): string => 
    `orgTree_${rootUserId}_depth${depth}`,
};

export const CacheMonitor = {
  logCacheAccess: (operation: string, key: string, hit: boolean): void => {
    if (process.env.NODE_ENV === 'development') {
      void operation; void key; void hit;
    }
  },

  logCachePerformance: (operation: string, key: string, duration: number): void => {
    if (process.env.NODE_ENV === 'development' && duration > 100) {
      console.warn(`[CachePerf] Slow ${operation} for ${key}: ${duration}ms`);
    }
  },
};
