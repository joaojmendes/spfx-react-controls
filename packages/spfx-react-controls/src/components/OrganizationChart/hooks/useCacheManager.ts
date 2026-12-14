import { useCallback } from 'react';
import { useIndexedDBCache } from '../../../hooks/useIndexedDB';

export interface ICacheManager {
  clearAllCaches: () => Promise<void>;
  // Organization cache methods
  orgCache: {
    getData: (key: string) => Promise<unknown>;
    setData: (key: string, data: unknown) => Promise<void>;
    deleteData: (key: string) => Promise<void>;
    clearAllCache: () => Promise<void>;
  };
}

/**
 * Advanced cache management hook for Company Directory
 * Provides centralized cache operations and performance monitoring
 */
export const useCacheManager = (): ICacheManager => {
  // Organization chart data cache with 2 hour expiration
  const orgCache = useIndexedDBCache<unknown>({ maxAgeMs: 2 * 60 * 60 * 1000 });

  /**
   * Clear all application caches
   */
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

/**
 * Cache key generation utilities
 */
export const CacheKeys = {
  /**
   * Generate cache key for user data
   */
  userData: (userPrincipalName: string): string => 
    `user_${userPrincipalName}`,

  /**
   * Generate cache key for direct reports
   */
  directReports: (userPrincipalName: string, page?: string): string => 
    `directReports_${userPrincipalName}_${page || 'initial'}`,

  /**
   * Generate cache key for peers
   */
  peers: (userPrincipalName: string, page?: string): string => 
    `peers_${userPrincipalName}_${page || 'initial'}`,

  /**
   * Generate cache key for managers
   */
  managers: (userPrincipalName: string): string => 
    `managers_${userPrincipalName}`,

  /**
   * Generate cache key for search results
   */
  search: (query: string, filters?: string): string => 
    `search_${query}_${filters || 'none'}`,

  /**
   * Generate cache key for organization tree
   */
  orgTree: (rootUserId: string, depth: number = 3): string => 
    `orgTree_${rootUserId}_depth${depth}`,
};

/**
 * Cache performance monitoring utilities
 */
export const CacheMonitor = {
  /**
   * Log cache hit/miss for monitoring
   */
  logCacheAccess: (operation: string, key: string, hit: boolean): void => {
    if (process.env.NODE_ENV === 'development') {
      // cache diagnostics intentionally omitted in production
      void operation; void key; void hit;
    }
  },

  /**
   * Log cache operation performance
   */
  logCachePerformance: (operation: string, key: string, duration: number): void => {
    if (process.env.NODE_ENV === 'development' && duration > 100) {
      console.warn(`[CachePerf] Slow ${operation} for ${key}: ${duration}ms`);
    }
  },
};
