// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';
import { useContext } from 'react';
import { SPFxContext } from '../spfx/SPFxContext';
import { useLogging } from './useLogging';
import { blobToBase64 } from '../utils/blobToBase64';
import type { IPerson } from '../models/IPerson';
import type { IPeoplePage } from '../models/IPeoplePage';
import type {
  IUseOrganizationChartGraphAPIProps,
  IUseOrganizationChartGraphAPIReturn,
} from '../models/IUseOrganizationChartGraphAPI';
import type { IGraphRequestClient } from '../models/IGraphRequestClient';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { createPeopleServiceError } from '../utils/peopleErrors';
import { isGraphNotFound, toPeopleServiceError } from '../utils/graphErrors';
import { toTrustedGraphPath } from '../utils/graphNextLink';
import { mapGraphUserToPerson } from '../utils/GraphPersonMapper';
import type { IPersonMappingOptions } from '../models/IPersonMappingOptions';

// Base fields to select for user queries
const USER_BASE_FIELDS =
  'id,displayName,mail,userPrincipalName,jobTitle,department,officeLocation,businessPhones,mobilePhone,companyName,employeeId,userType';
const USER_EXTENDED_FIELDS = `${USER_BASE_FIELDS},aboutMe,skills`;

// Source widget's sortable User properties for server-side `$orderby`
// (source `SORTABLE_USER_PROPERTIES`).
const SORTABLE_USER_PROPERTIES: string[] = [
  'displayName',
  'mail',
  'userPrincipalName',
  'givenName',
  'surname',
  'userType',
  'department',
];

/**
 * Microsoft Graph API operations for the organization chart, migrated from
 * the original widget (`m365-widgets` `useGraphAPIs`). The Graph requests,
 * manager-chain walk, paging, photo enrichment and error classification
 * preserve the source behavior; records are mapped onto the library `IPerson`
 * contract and failures become typed `IPeopleServiceError` values.
 */
export const useOrganizationChartGraphAPI = ({
  context,
}: IUseOrganizationChartGraphAPIProps): IUseOrganizationChartGraphAPIReturn => {
  const providerContext = useContext(SPFxContext);
  const spfxContext = context ?? providerContext;
  const { error: logError } = useLogging('useOrganizationChartGraphAPI');

  // Create Graph client function
  const getGraphClient = React.useCallback(
    async (): Promise<IGraphRequestClient> => {
      if (!spfxContext) {
        throw createPeopleServiceError(
          PeopleServiceErrorCode.contextUnavailable,
          'No SPFx context is available for the automatic Microsoft Graph data mode. Pass `context`, render inside SPFxControlsProvider, or use the static/custom data modes.',
          { retryable: false },
        );
      }
      return (await spfxContext.msGraphClientFactory.getClient(
        '3',
      )) as IGraphRequestClient;
    },
    [spfxContext],
  );

  /**
   * Helper function to handle Graph API errors consistently: the failure is
   * logged with sanitized context and rethrown as a typed people-service
   * error so consumers receive stable, stable codes.
   */
  const handleGraphError = React.useCallback(
    (error: unknown, operation: string): Error => {
      logError(`Error in ${operation}`, toPeopleServiceError(error, operation));
      return toPeopleServiceError(error, operation);
    },
    [logError],
  );

  /**
   * Photo enrichment mirroring the source widget: every mapped person
   * carries the SharePoint profile-picture URL built from the site URL +
   * UPN (Graph never sends photos in these projections). The source
   * always emitted the URL inside a per-person `try` block — including the
   * empty-UPN `username=` case — so enrichment stays on unconditionally.
   */
  const mappingOptions = React.useMemo<IPersonMappingOptions | undefined>(() => {
    const siteUrl = spfxContext?.pageContext?.web?.absoluteUrl;
    return {
      resolvePhotoUrl: (upn: string) =>
        siteUrl ? `${siteUrl}//_layouts/15/userphoto.aspx?size=L&username=${upn}` : undefined,
    };
  }, [spfxContext]);

  /**
   * Get user photo as base64 data URL
   */
  const getUserPhoto = React.useCallback(
    async (userId?: string): Promise<string | undefined> => {
      try {
        const endpoint = userId ? `/users/${userId}/photo/$value` : '/me/photo/$value';
        const client = await getGraphClient();

        const photoBlob = await client.api(endpoint).get();

        if (photoBlob instanceof Blob) {
          return await blobToBase64(photoBlob);
        }

        return undefined;
      } catch (error: unknown) {
        // Photo not found is expected and not an error
        if (isGraphNotFound(error) || (error as { code?: string })?.code === 'ImageNotFound') {
          return undefined;
        }

        logError(
          `Could not fetch photo for user ${userId || 'current'}`,
          error instanceof Error ? error : undefined,
        );
        return undefined;
      }
    },
    [getGraphClient, logError],
  );

  /**
   * Get user profile information
   */
  const getUserProfile = React.useCallback(
    async (userId?: string): Promise<IPerson> => {
      try {
        const endpoint = userId ? `/users/${userId}` : '/me';
        const client = await getGraphClient();

        const response = await client
          .api(endpoint)
          .select(USER_EXTENDED_FIELDS)
          .get();

        const user = mapGraphUserToPerson(
          response as Parameters<typeof mapGraphUserToPerson>[0],
          mappingOptions,
        );
        if (!user) {
          throw new Error('Microsoft Graph returned an invalid user profile.');
        }

        return user;
      } catch (error) {
        throw handleGraphError(error, 'getUserProfile');
      }
    },
    [getGraphClient, handleGraphError, mappingOptions],
  );

  /**
   * Get user's manager
   */
  const getUserManager = React.useCallback(
    async (userId?: string): Promise<IPerson | undefined> => {
      try {
        const endpoint = userId ? `/users/${userId}/manager` : '/me/manager';
        const client = await getGraphClient();

        const response = await client.api(endpoint).select(USER_BASE_FIELDS).get();

        const id = (response as { id?: unknown })?.id;
        if (typeof id !== 'string' || id === '') {
          return undefined;
        }

        return (
          mapGraphUserToPerson(
            response as Parameters<typeof mapGraphUserToPerson>[0],
            mappingOptions,
          ) ?? undefined
        );
      } catch (error: unknown) {
        // No manager is expected and not an error
        if (
          isGraphNotFound(error) ||
          (error as { code?: string })?.code === 'Request_ResourceNotFound'
        ) {
          return undefined;
        }

        throw handleGraphError(error, 'getUserManager');
      }
    },
    [getGraphClient, handleGraphError, mappingOptions],
  );

  /**
   * Get the total count of direct reports for a user
   */
  const getTotalDirectReports = React.useCallback(
    async (userId?: string): Promise<number> => {
      try {
        const endpoint = userId
          ? `/users/${userId}/directReports/$count`
          : '/me/directReports/$count';
        const client = await getGraphClient();

        const count = await client
          .api(endpoint)
          .header('ConsistencyLevel', 'eventual')
          .get();

        return Number(count) || 0;
      } catch (error: unknown) {
        // User not found or no direct reports is expected and not an error
        if (
          isGraphNotFound(error) ||
          (error as { code?: string })?.code === 'Request_ResourceNotFound'
        ) {
          return 0;
        }

        logError(
          `Could not fetch direct reports count for user ${userId || 'current'}`,
          error instanceof Error ? error : undefined,
        );
        return 0;
      }
    },
    [getGraphClient, logError],
  );

  /**
   * Get all managers in the hierarchy: `$expand=manager($levels=max)` walk,
   * each member enriched with its direct-report count, returned most senior
   * first.
   */
  const getAllManagers = React.useCallback(
    async (userId?: string): Promise<IPerson[]> => {
      try {
        const endpoint = userId ? `/users/${userId}` : '/me';
        const client = await getGraphClient();

        const response = (await client
          .api(`${endpoint}?$expand=manager($levels=max;$select=${USER_BASE_FIELDS})`)
          .select('id,displayName')
          .header('ConsistencyLevel', 'eventual')
          .get()) as { manager?: unknown } | undefined;

        
        const rawManagers: unknown[] = [];
        let currentManager = (response as { manager?: unknown } | undefined)?.manager;
        while (currentManager) {
          rawManagers.push(currentManager);
          currentManager = (currentManager as { manager?: unknown })?.manager;
        }

        const managers: IPerson[] = [];
        for (const raw of rawManagers) {
          const manager = mapGraphUserToPerson(
            raw as Parameters<typeof mapGraphUserToPerson>[0],
            mappingOptions,
          );
          if (manager) {
            managers.push(manager);
          }
        }

        // Fetch direct reports count for all managers in parallel using the existing function
        if (managers.length > 0) {
          try {
            const countPromises = managers.map(async (manager) => {
              try {
                const count = await getTotalDirectReports(manager.id);
                return { managerId: manager.id, count };
              } catch (error) {
                logError(
                  `Failed to get direct reports count for manager ${manager.id}`,
                  error instanceof Error ? error : undefined,
                );
                return { managerId: manager.id, count: 0 };
              }
            });

            const countResults = await Promise.all(countPromises);

            // Update managers with their direct reports count
            countResults.forEach(({ managerId, count }) => {
              const manager = managers.find((m) => m.id === managerId);
              if (manager) {
                manager.totalDirectReports = count;
              }
            });
          } catch (error) {
            logError(
              'Error fetching direct reports count for managers',
              error instanceof Error ? error : undefined,
            );
            // Set default count to 0 for all managers if parallel fetch fails
            managers.forEach((manager) => {
              manager.totalDirectReports = 0;
            });
          }
        }

        return managers.reverse();
      } catch (error: unknown) {
        // No managers is expected and not an error
        if (
          isGraphNotFound(error) ||
          (error as { code?: string })?.code === 'Request_ResourceNotFound'
        ) {
          return [];
        }

        throw handleGraphError(error, 'getAllManagers');
      }
    },
    [getGraphClient, getTotalDirectReports, handleGraphError, logError, mappingOptions],
  );

  /**
   * Get user's direct reports with paging support
   */
  const getUserDirectReports = React.useCallback(
    async (
      userId?: string,
      pageSize: number = 20,
      nextPageToken?: string,
    ): Promise<IPeoplePage<IPerson>> => {
      try {
        const client = await getGraphClient();
        let response: {
          value?: Array<{ id?: string; userPrincipalName?: string }>;
          '@odata.nextLink'?: string;
          '@odata.count'?: number;
        };

        if (nextPageToken) {
          // Library security posture: continuation tokens are validated
          // (host allow-list, /v1.0 root, directReports scope) before
          // reuse — the source widget trusted them verbatim. The subject
          // key stays unconstrained: the data hook validates subject
          // match, and peers continuation legitimately targets the
          // *manager's* collection while the subject is the peer.
          response = (await client
            .api(toTrustedGraphPath(nextPageToken))
            .get()) as typeof response;
        } else {
          // Initial request
          const endpoint = userId ? `/users/${userId}/directReports` : '/me/directReports';
          response = (await client
            .api(endpoint)
            .select(USER_BASE_FIELDS)
            .top(pageSize)
            .count(true)
            .get()) as typeof response;
        }

        const directReports: IPerson[] = [];
        for (const entry of response?.value ?? []) {
          const report = mapGraphUserToPerson(
            entry as Parameters<typeof mapGraphUserToPerson>[0],
            mappingOptions,
          );
          if (report) {
            directReports.push(report);
          }
        }

        return {
          items: directReports,
          hasMore: Boolean(response?.['@odata.nextLink']),
          nextPageToken: response?.['@odata.nextLink'],
          totalCount: response?.['@odata.count'],
        };
      } catch (error) {
        throw handleGraphError(error, 'getUserDirectReports');
      }
    },
    [getGraphClient, handleGraphError, mappingOptions],
  );

  /**
   * Get user's peers (colleagues with the same manager) with pagination support
   */
  const getUserPeers = React.useCallback(
    async (
      userId?: string,
      pageSize: number = 20,
      nextPageToken?: string,
    ): Promise<IPeoplePage<IPerson>> => {
      try {
        const manager = await getUserManager(userId);
        if (!manager) {
          return {
            items: [],
            hasMore: false,
            nextPageToken: undefined,
            totalCount: 0,
          };
        }

        const result = await getUserDirectReports(manager.id, pageSize, nextPageToken);
        const currentUserId = userId || (await getUserProfile()).id;

        // Filter out the current user from the direct reports to get peers
        const peers = result.items.filter((report) => report.id !== currentUserId);

        return {
          items: peers,
          hasMore: result.hasMore,
          nextPageToken: result.nextPageToken,
          totalCount: result.totalCount ? result.totalCount - 1 : undefined, // Subtract 1 for the current user
        };
      } catch (error) {
        logError(
          'Error fetching user peers',
          error instanceof Error ? error : undefined,
        );
        return {
          items: [],
          hasMore: false,
          nextPageToken: undefined,
          totalCount: 0,
        };
      }
    },
    [getUserManager, getUserDirectReports, getUserProfile, logError],
  );

  /**
   * Search users in the organization (source `searchUsers`): OData filter
   * passthrough when the term already is one, otherwise a `startswith`
   * filter over display name, UPN and mail.
   */
  const searchUsers = React.useCallback(
    async (searchTerm: string, top: number = 20): Promise<IPerson[]> => {
      try {
        const client = await getGraphClient();

        let apiCall = client.api('/users');

        if (
          searchTerm.includes(' eq ') ||
          searchTerm.includes(' and ') ||
          searchTerm.includes(' or ') ||
          searchTerm.includes('contains(') ||
          searchTerm.includes('startswith(')
        ) {
          apiCall = apiCall.filter(searchTerm);
        } else {
          const filterExpression = `startswith(displayName,'${searchTerm}') or startswith(userPrincipalName,'${searchTerm}') or startswith(mail,'${searchTerm}')`;
          apiCall = apiCall.filter(filterExpression);
        }

        const response = (await apiCall
          .select(USER_BASE_FIELDS)
          .top(top)
          .get()) as { value?: unknown[] } | undefined;

        if (!response?.value?.length) {
          return [];
        }

        const users: IPerson[] = [];
        for (const entry of response.value) {
          const user = mapGraphUserToPerson(
            entry as Parameters<typeof mapGraphUserToPerson>[0],
            mappingOptions,
          );
          if (user) {
            users.push(user);
          }
        }
        return users;
      } catch (error) {
        throw handleGraphError(error, 'searchUsers');
      }
    },
    [getGraphClient, handleGraphError, mappingOptions],
  );

  /**
   * Get users with pagination support (source `getUsers`): continuation
   * tokens reuse the `@odata.nextLink` verbatim; the initial request
   * supports server-side sort (validated against the source's sortable
   * property list) and filter (query-string, OData or simple term).
   */
  const getUsers = React.useCallback(
    async (
      pageToken?: string,
      pageSize: number = 20,
      filter?: string,
      sortColumn?: string,
      sortDirection: 'ascending' | 'descending' = 'ascending',
    ): Promise<IPeoplePage<IPerson>> => {
      try {
        const client = await getGraphClient();
        let response: {
          value?: Array<Record<string, unknown> & { '@removed'?: boolean }>;
          '@odata.nextLink'?: string;
          '@odata.count'?: number;
        };

        if (pageToken) {
          // Library security posture: directory continuation tokens are
          // validated (host allow-list, /v1.0 root, users scope) before
          // reuse — the source widget trusted them verbatim.
          response = (await client
            .api(toTrustedGraphPath(pageToken, { collection: 'users' }))
            .get()) as typeof response;
        } else {
          let apiCall = client
            .api('/users')
            .select(`${USER_BASE_FIELDS},managerId`)
            .top(pageSize)
            .count(true);

          if (sortColumn) {
            if (!SORTABLE_USER_PROPERTIES.includes(sortColumn)) {
              logError(
                `Sort property '${sortColumn}' is not supported by Microsoft Graph API for User objects. Skipping server-side sorting.`,
                new Error(`Unsupported sort property: ${sortColumn}`),
              );
            } else {
              const direction = sortDirection === 'descending' ? 'desc' : 'asc';
              apiCall = apiCall.orderby(`${sortColumn} ${direction}`);
            }
          }

          if (filter) {
            apiCall = apiCall.header('ConsistencyLevel', 'eventual');

            if (filter.includes('$')) {
              const params = new URLSearchParams(
                filter.startsWith('?') ? filter.slice(1) : filter,
              );

              const searchParam = params.get('$search');
              if (searchParam) {
                const searchTerm = searchParam.replace(/^"|"$/g, '');
                if (searchTerm.includes(':')) {
                  apiCall = apiCall.search(`"${searchTerm}"`);
                } else {
                  const filterExpression = `startswith(displayName,'${searchTerm}') or startswith(mail,'${searchTerm}') or contains(displayName,'${searchTerm}')`;
                  apiCall = apiCall.filter(filterExpression);
                }
              }

              const filterParam = params.get('$filter');
              if (filterParam) {
                apiCall = apiCall.filter(filterParam);
              }

              const orderByParam = params.get('$orderby');
              if (orderByParam) {
                apiCall = apiCall.orderby(orderByParam);
              }
            } else if (
              filter.includes(' eq ') ||
              filter.includes('contains(') ||
              filter.includes('startswith(')
            ) {
              apiCall = apiCall.filter(filter);
            } else {
              const filterExpression = `startswith(displayName,'${filter}') or contains(displayName,'${filter}') or startswith(mail,'${filter}')`;
              apiCall = apiCall.filter(filterExpression);
            }
          }

          response = (await apiCall.get()) as typeof response;
        }

        const users: IPerson[] = [];
        for (const entry of response?.value ?? []) {
          if (entry['@removed']) {
            continue;
          }
          const user = mapGraphUserToPerson(
            entry as Parameters<typeof mapGraphUserToPerson>[0],
            mappingOptions,
          );
          if (user) {
            users.push(user);
          }
        }

        return {
          items: users,
          hasMore: Boolean(response?.['@odata.nextLink']),
          nextPageToken: response?.['@odata.nextLink'],
          totalCount: response?.['@odata.count'],
        };
      } catch (error) {
        throw handleGraphError(error, 'getUsers');
      }
    },
    [getGraphClient, handleGraphError, logError, mappingOptions],
  );

  // Stable operation sets: consumers (the data hook, the control) depend on
  // these identities, so an unstable return would re-create every dependent
  // callback on each render.
  const operations = React.useMemo<IUseOrganizationChartGraphAPIReturn>(
    () => ({
      getUserProfile,
      getUserManager,
      getAllManagers,
      getUserDirectReports,
      getUserPeers,
      getUserPhoto,
      getTotalDirectReports,
      searchUsers,
      getUsers,
    }),
    [
      getUserProfile,
      getUserManager,
      getAllManagers,
      getUserDirectReports,
      getUserPeers,
      getUserPhoto,
      getTotalDirectReports,
      searchUsers,
      getUsers,
    ],
  );

  // Early return with error functions if context is not available. The
  // source throws a plain Error; the library contract requires the typed
  // `contextUnavailable` classification, so the source's intent keeps its
  // library code.
  const unavailableOperations =
    React.useMemo<IUseOrganizationChartGraphAPIReturn>(() => {
      const errorFn = async (): Promise<never> => {
        throw createPeopleServiceError(
          PeopleServiceErrorCode.contextUnavailable,
          'No SPFx context is available for the automatic Microsoft Graph data mode. Pass `context`, render inside SPFxControlsProvider, or use the static/custom data modes.',
          { retryable: false },
        );
      };

      return {
        getUserProfile: errorFn,
        getUserManager: errorFn,
        getAllManagers: errorFn,
        getUserDirectReports: errorFn,
        getUserPeers: errorFn,
        getUserPhoto: errorFn,
        getTotalDirectReports: errorFn,
        searchUsers: errorFn,
        getUsers: errorFn,
      };
    }, []);

  return spfxContext ? operations : unavailableOperations;
};