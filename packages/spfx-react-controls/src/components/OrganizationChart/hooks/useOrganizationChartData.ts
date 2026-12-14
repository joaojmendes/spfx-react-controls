import { CacheKeys, CacheMonitor, useCacheManager } from "./useCacheManager";
import { useLogging } from '../../../hooks/useLogging';
import { ErrorType } from '../../../types/loggingTypes';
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
  const { error: logError, info } = useLogging('OrganizationChart');

  const [userData, setUserData] = useState<IUserData | undefined>(undefined);
  const [organizationTree, setOrganizationTree] = useState<
    IOrganizationNode | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const cacheManager = useCacheManager();
  const { getData, setData, deleteData } = cacheManager.orgCache;

  const getCacheKey = useCallback((targetUserId?: string): string => {
    const userId = targetUserId || "me";
    return CacheKeys.userData(userId);
  }, []);

  const {
    getUserProfile,
    getUserManager,
    getAllManagers,
    getUserDirectReports,
    getUserPeers,
    getTotalDirectReports,
  } = useGraphAPIs({ context });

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

  const fetchUserData = useCallback(
    async (targetUserId?: string): Promise<void> => {
      try {
        setIsLoading(true);
        setError(undefined);

        const cacheKey = getCacheKey(targetUserId);
        const startTime = Date.now();

        const cachedData = await getData(cacheKey) as IUserData | undefined;

        if (cachedData) {
          CacheMonitor.logCacheAccess("fetchUserData", cacheKey, true);
          CacheMonitor.logCachePerformance("getData", cacheKey, Date.now() - startTime);

          info("Using cached user data", sanitizeUserData({
              operation: "fetchUserData",
              targetUserId: targetUserId || "current user",
              cacheKey,
            }));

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

        CacheMonitor.logCacheAccess("fetchUserData", cacheKey, false);
        
        info("Fetching fresh data from Graph API", sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          }));
        info("Fetching fresh data from Graph API", sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          }));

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

        await setData(cacheKey, newUserData);
        info("User data cached", sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            cacheKey,
          }));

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
        logError("Error fetching user data", err as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "fetchUserData",
            targetUserId: targetUserId || "current user",
            errorMessage,
            cacheKey: getCacheKey(targetUserId),
          }));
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

  const clearCache = useCallback(
    async (targetUserId?: string): Promise<void> => {
      try {
        const cacheKey = getCacheKey(targetUserId);
        await deleteData(cacheKey);
        info("Cache cleared for user", sanitizeUserData({
            operation: "clearCache",
            targetUserId: targetUserId || "me",
            cacheKey,
          }));
      } catch (catchError) {
        logError("Error clearing cache for user", catchError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "clearCache",
            targetUserId: targetUserId || "current user",
            cacheKey: getCacheKey(targetUserId),
            errorMessage: (catchError as Error)?.message,
          }));
      }
    },
    [getCacheKey, deleteData]
  );

  const clearAllCache = useCallback(async (): Promise<void> => {
    try {
      await cacheManager.clearAllCaches();
      info("All application caches cleared via cache manager", sanitizeUserData({
          operation: "clearAllCache",
        }));
    } catch (catchError) {
      logError("Error clearing all cache", catchError as Error, ErrorType.SYSTEM, sanitizeUserData({
          operation: "clearAllCache",
          errorMessage: (catchError as Error)?.message,
        }));
    }
  }, [cacheManager, info, logError]);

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
      } catch (catchError) {
        logError("Error loading more direct reports", catchError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "loadMoreDirectReports",
            userId,
            pageSize,
            errorMessage: (catchError as Error)?.message,
          }));
        return {
          directReports: [],
          hasMore: false,
        };
      }
    },
    [getUserDirectReports, logError]
  );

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
      } catch (catchError) {
        logError("Error loading more peers", catchError as Error, ErrorType.SYSTEM, sanitizeUserData({
            operation: "loadMorePeers",
            userId,
            pageSize,
            errorMessage: (catchError as Error)?.message,
          }));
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
