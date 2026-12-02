import { User } from '@microsoft/microsoft-graph-types';
import { useCallback } from 'react';
import { useSPFxContext } from '../spfx/useSPFxContext';
import { useLogging } from './useLogging';
import type { IUseGraphAPIReturn } from '../models/IUseGraphAPI';

export type { IUseGraphAPIReturn, IUserInfo } from '../models/IUseGraphAPI';

/**
 * Hook for Microsoft Graph API operations
 * Calls `context.msGraphClientFactory` directly — the SPFx-native way.
 */
export const useGraphAPI = (): IUseGraphAPIReturn => {
  const context = useSPFxContext();
  const { warn, error: logError } = useLogging();

  const getUser = useCallback(async (userId: string): Promise<User | null> => {
    if (!context) {
      warn('SPFx context not available');
      return null;
    }

    try {
      const client = await context.msGraphClientFactory.getClient('3');
      return await client.api(`/users/${userId}`).get();
    } catch (error) {
      logError('Error fetching user:', error instanceof Error ? error : undefined);
      return null;
    }
  }, [context, warn, logError]);

  const getCurrentUser = useCallback(async (): Promise<User | null> => {
    if (!context) {
      warn('SPFx context not available');
      return null;
    }

    try {
      const client = await context.msGraphClientFactory.getClient('3');
      return await client.api('/me').get();
    } catch (error) {
      logError('Error fetching current user:', error instanceof Error ? error : undefined);
      return null;
    }
  }, [context, warn, logError]);

  const searchUsers = useCallback(async (query: string, top: number = 10): Promise<User[]> => {
    if (!context) {
      warn('SPFx context not available');
      return [];
    }

    try {
      const client = await context.msGraphClientFactory.getClient('3');
      const result = await client
        .api('/users')
        .header('ConsistencyLevel', 'eventual')
        .search(`"${query}"`)
        .top(top)
        .get();
      return result?.value ?? [];
    } catch (error) {
      logError('Error searching users:', error instanceof Error ? error : undefined);
      return [];
    }
  }, [context, warn, logError]);

  const getUserPhoto = useCallback(async (userId: string): Promise<string | null> => {
    if (!context) {
      warn('SPFx context not available');
      return null;
    }

    try {
      const client = await context.msGraphClientFactory.getClient('3');
      const photoBlob = await client
        .api(`/users/${userId}/photo/$value`)
        .responseType('blob' as any)
        .get();
      return photoBlob ? URL.createObjectURL(photoBlob as Blob) : null;
    } catch (error) {
      logError('Error fetching user photo:', error instanceof Error ? error : undefined);
      return null;
    }
  }, [context, warn, logError]);

  return {
    getUser,
    getCurrentUser,
    searchUsers,
    getUserPhoto,
  };
};
