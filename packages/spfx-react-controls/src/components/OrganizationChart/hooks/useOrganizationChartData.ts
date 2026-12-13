import { CacheKeys, CacheMonitor, useCacheManager } from "./useCacheManager";
import { ErrorType, useLogging } from "@spteck/m365-hooks";
import {
  IDirectReport,
  IManager,
  IOrganizationNode,
  IUserData,
  IUserProfile,
} from "../models/IUserData";
import { useCallback, useState } from "react";

import { BaseComponentContext } from "@microsoft/sp-component-base";
import { sanitizeUserData } from "./useUtils";
import { useGraphAPIs } from "./useGraphAPIs";

export interface IUseOrganizationChartDataProps {
  context: BaseComponentContext;
}

export interface IUseOrganizationChartDataResult {
  userData: IUserData | undefined;
  organizationTree: IOrganizationNode | undefined;
  isLoading: boolean;
  error: string | undefined;
  fetchUserData: (targetUserId?: string) => Promise<void>;
  clearCache: (targetUserId?: string) => Promise<void>;
  clearAllCache: () => Promise<void>;
  loadMoreDirectReports: (
    userId: string,
    pageSize?: number,
    nextPageToken?: string
  ) => Promise<{
    directReports: IDirectReport[];
    hasMore: boolean;
    nextPageToken?: string;
    totalCount?: number;
  }>;
  loadMorePeers: (
    userId: string,
    pageSize?: number,
    nextPageToken?: string
  ) => Promise<{
    peers: IDirectReport[];
    hasMore: boolean;
    nextPageToken?: string;
    totalCount?: number;
  }>;
}

export const useOrganizationChartData = ({
  context,
}: IUseOrganizationChartDataProps): IUseOrganizationChartDataResult => {
  // Initialize logging
  if (!context) {
    console.warn("Context not available");
    return {
      userData: undefined,
      organizationTree: undefined,
      isLoading: false,
      error: "Context not available",
      fetchUserData: async () => {},
      clearCache: async () => {},
      clearAllCache: async () => {},
      loadMoreDirectReports: async () => ({
        directReports: [],
        hasMore: false,
      }),
      loadMorePeers: async () => ({
        peers: [],
        hasMore: false,
      }),
    };
  }
  const { logError, logInfo } = useLogging();

  // Local state instead of global state
  const [userData, setUserData] = useState<IUserData | undefined>(undefined);
  const [organizationTree, setOrganizationTree] = useState<
    IOrganizationNode | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>(undefined);

  // Use centralized cache manager for optimized caching
  const cacheManager = useCacheManager();
  const { getData, setData, deleteData } = cacheManager.orgCache;

  /**
   * Generate a cache key for user data using centralized key manager
   */
  const getCacheKey = useCallback((targetUserId?: string): string => {
    const userId = targetUserId || "me";
    return CacheKeys.userData(userId);
  }, []);

  // Use the Graph API hook
  const {
    getUserProfile,
    getUserManager,
    getAllManagers,
    getUserDirectReports,
    getUserPeers,
    getTotalDirectReports,
  } = useGraphAPIs({ context });

  /**
   * Build organization tree structure
   */
  const buildOrganizationTree = useCallback(
    async (
      user: IUserProfile,
      managers: IManager[],
      manager?: IManager,
      directReports?: number
    ): Promise<IOrganizationNode> => {
      const userNode: IOrganizationNode = {
        id: user.id,
        displayName: user.displayName,
        jobTitle: user.jobTitle,
        department: user.department,
        mail: user.mail,
        userPrincipalName: user.userPrincipalName,
        photoUrl: user.photoUrl,
        location: user.officeLocation,
        skills: user.skills,
        aboutMe: user.aboutMe,
        phone: user.mobilePhone || user.businessPhones?.[0],
        managerId: manager?.id,
        managers: managers,
        level: 0,
       
        isExpanded: true,
        userType: user.userType,
        hasDirectReports: directReports && directReports > 0 ? true : false,
        totalDirectReports: directReports || 0,
      };

   
      return userNode;
    },
    [logError]
  );

  /**
   * Fetch user data including profile, manager, direct reports, and peers
   * Uses cache to improve performance and reduce API calls
   * Implements lazy loading - only loads direct reports for the selected user
   */
  const fetchUserData = useCallback(
    async (targetUserId?: string): Promise<void> => {
      try {
        setIsLoading(true);
        setError(undefined);

        const cacheKey = getCacheKey(targetUserId);
        const startTime = Date.now();

        // Check if data exists in cache
        const cachedData = await getData(cacheKey) as IUserData | undefined;

        if (cachedData) {
          // Log cache hit and performance monitoring
          CacheMonitor.logCacheAccess("fetchUserData", cacheKey, true);
          CacheMonitor.logCachePerformance("getData", cacheKey, Date.now() - startTime);

          // Use cached data
          logInfo(
            "useOrganizationChartData",
            "Using cached user data",
            sanitizeUserData({
              operation: "fetchUserData",
              targetUserId: targetUserId || "current user",
              cacheKey,
            })
          );

          // Build organization tree from cached data
          const orgTree = await buildOrganizationTree(
            cachedData.user,
            cachedData.managers,
            cachedData.manager,
             cachedData?.totalDirectReports
          );

          setUserData(cachedData);
          setOrganizationTree(orgTree);
          setIsLoading(false);
          setError(undefined);
          return;
        }

        // If no cached data, fetch from API with lazy loading strategy
        CacheMonitor.logCacheAccess("fetchUserData", cacheKey, false);
        
        logInfo(
          "useOrganizationChartData",
          "Fetching fresh data from Graph API",
          sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          })
        );
        logInfo(
          "useOrganizationChartData",
          "Fetching fresh data from Graph API",
          sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          })
        );

        // Always fetch user profile, manager, and manager chain for navigation
        const [user, manager, allManagers, totalDirectReports] = await Promise.all([
          getUserProfile(targetUserId),
          getUserManager(targetUserId),
          getAllManagers(targetUserId),
          getTotalDirectReports(targetUserId),
        ]);

        const newUserData: IUserData = {
          user,
          manager,
          managers: allManagers,
          totalDirectReports: totalDirectReports,
          peers: [],
        };

        // Cache the fetched data
        await setData(cacheKey, newUserData);
        logInfo(
          "useOrganizationChartData",
          "User data cached",
          sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          })
        );

        // Build organization tree
        const orgTree = await buildOrganizationTree(
          user,
          allManagers,
          manager,
          totalDirectReports
        );

        setUserData(newUserData);
        setOrganizationTree(orgTree);
        setIsLoading(false);
        setError(undefined);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An unknown error occurred";
        setError(errorMessage);
        setIsLoading(false);
        logError(
          "useOrganizationChartData",
          "Error fetching user data",
          err as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            errorMessage,
            cacheKey: getCacheKey(targetUserId),
          })
        );
      }
    },
    [
      getUserProfile,
      getUserManager,
      getAllManagers,
      getUserDirectReports,

      buildOrganizationTree,
    ]
  );

  /**
   * Clear cache for a specific user
   */
  const clearCache = useCallback(
    async (targetUserId?: string): Promise<void> => {
      try {
        const cacheKey = getCacheKey(targetUserId);
        await deleteData(cacheKey);
        logInfo(
          "useOrganizationChartData",
          "Cache cleared for user",
          sanitizeUserData({
            operation: "clearCache",
            targetUserId: targetUserId || "me",
            cacheKey,
          })
        );
      } catch (error) {
        logError(
          "useOrganizationChartData",
          "Error clearing cache for user",
          error as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            operation: "clearCache",
            targetUserId: targetUserId || "current user",
            cacheKey: getCacheKey(targetUserId),
            errorMessage: (error as Error)?.message,
          })
        );
      }
    },
    [getCacheKey, deleteData]
  );

  /**
   * Clear all cached data
   */
  const clearAllCache = useCallback(async (): Promise<void> => {
    try {
      // Use the centralized cache manager for clearing all caches
      await cacheManager.clearAllCaches();
      logInfo(
        "useOrganizationChartData",
        "All application caches cleared via cache manager",
        sanitizeUserData({
          operation: "clearAllCache",
        })
      );
    } catch (error) {
      logError(
        "useOrganizationChartData",
        "Error clearing all cache",
        error as Error,
        ErrorType.SYSTEM,
        sanitizeUserData({
          operation: "clearAllCache",
          errorMessage: (error as Error)?.message,
        })
      );
    }
  }, [cacheManager, logInfo, logError]);

  /**
   * Load more direct reports with paging support for infinite scroll
   */
  const loadMoreDirectReports = useCallback(
    async (
      userId: string,
      pageSize?: number,
      nextPageToken?: string
    ): Promise<{
      directReports: IDirectReport[];
      hasMore: boolean;
      nextPageToken?: string;
      totalCount?: number;
    }> => {
      try {
        const result = await getUserDirectReports(
          userId,
          pageSize,
          nextPageToken
        );
        return result;
      } catch (error) {
        logError(
          "useOrganizationChartData",
          "Error loading more direct reports",
          error as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            operation: "loadMoreDirectReports",
            userId,
            pageSize,
            errorMessage: (error as Error)?.message,
          })
        );
        return {
          directReports: [],
          hasMore: false,
        };
      }
    },
    [getUserDirectReports, logError]
  );

  /**
   * Load more peers with paging support for infinite scroll
   */
  const loadMorePeers = useCallback(
    async (
      userId: string,
      pageSize?: number,
      nextPageToken?: string
    ): Promise<{
      peers: IDirectReport[];
      hasMore: boolean;
      nextPageToken?: string;
      totalCount?: number;
    }> => {
      try {
        const result = await getUserPeers(userId, pageSize, nextPageToken);
        return result;
      } catch (error) {
        logError(
          "useOrganizationChartData",
          "Error loading more peers",
          error as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            operation: "loadMorePeers",
            userId,
            pageSize,
            errorMessage: (error as Error)?.message,
          })
        );
        return {
          peers: [],
          hasMore: false,
        };
      }
    },
    [getUserPeers, logError]
  );

  return {
    userData,
    organizationTree,
    isLoading,
    error,
    fetchUserData,
    clearCache,
    clearAllCache,
    loadMoreDirectReports,
    loadMorePeers,
  };
};
