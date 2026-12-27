// Narrow port of the legacy @spteck/m365-hooks hook
// src/hooks/useEntraGroups.ts (m365-hooks repository, file inspected locally;
// the legacy package is not a dependency of this library).
// Behavior preserved exactly: empty query clears results, GUID query resolves
// as an exact group without a request, bounded server search (top 10,
// startsWith with escaped OData string), stale-response guard, membership
// check in sequential batches of 20 via /me/checkMemberGroups, and lower-case
// de-duplicated normalized group ids.
// Only adaptation: the models resolve to this folder's model files
// (IEntraGroup / IEntraGroupsContext / IUseEntraGroups); the SPFx
// BaseComponentContext.msGraphClientFactory structurally satisfies
// IEntraGroupsContext.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { IEntraGroup } from '../models/IEntraGroup';
import type { IEntraGroupsContext } from '../models/IEntraGroupsContext';
import type { IUseEntraGroups } from '../models/IUseEntraGroups';

interface IGraphRequest {
  filter: (filter: string) => IGraphRequest;
  select: (properties: string) => IGraphRequest;
  top: (maxResults: number) => IGraphRequest;
  get: () => Promise<unknown>;
  post: (body: object) => Promise<unknown>;
}

interface IGraphClient {
  api: (path: string) => IGraphRequest;
}

interface IGraphGroup {
  id?: string;
  displayName?: string;
}

interface IGraphGroupsResponse {
  value?: IGraphGroup[];
}

interface ICheckMemberGroupsResponse {
  value?: string[];
}

const GROUP_RESULT_LIMIT = 10;
const GROUP_MEMBERSHIP_BATCH_SIZE = 20;
const GROUP_OBJECT_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const escapeODataString = (value: string): string => value.replace(/'/g, "''");

const toEntraGroup = (group: IGraphGroup): IEntraGroup | undefined => {
  const id = group.id?.trim();
  if (!id || !GROUP_OBJECT_ID_PATTERN.test(id)) return undefined;
  return {
    id,
    displayName: group.displayName?.trim() || id,
  };
};

const normalizeGroupIds = (groupIds: readonly string[]): string[] => Array.from(
  new Map(
    groupIds
      .map((groupId) => groupId.trim())
      .filter(Boolean)
      .map((groupId) => [groupId.toLocaleLowerCase(), groupId]),
  ).values(),
);

const toError = (error: unknown): Error => error instanceof Error
  ? error
  : new Error('Microsoft Graph request failed.');

export const useEntraGroups = (
  context?: IEntraGroupsContext,
): IUseEntraGroups => {
  const [groups, setGroups] = useState<IEntraGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | undefined>();
  const searchRequestIdRef = useRef(0);

  useEffect(() => () => {
    searchRequestIdRef.current += 1;
  }, []);

  const searchGroups = useCallback(async (searchValue: string): Promise<IEntraGroup[]> => {
    const query = searchValue.trim();
    const requestId = searchRequestIdRef.current + 1;
    searchRequestIdRef.current = requestId;
    setError(undefined);

    if (!query) {
      setGroups([]);
      setIsLoading(false);
      return [];
    }

    if (GROUP_OBJECT_ID_PATTERN.test(query)) {
      const exactGroup = { id: query, displayName: query };
      setGroups([exactGroup]);
      setIsLoading(false);
      return [exactGroup];
    }

    if (!context) {
      const contextError = new Error('Microsoft 365 context is required to search Entra groups.');
      setGroups([]);
      setIsLoading(false);
      setError(contextError);
      return [];
    }

    setIsLoading(true);
    try {
      const graphClient = await context.msGraphClientFactory.getClient('3') as IGraphClient;
      const response = await graphClient
        .api('/groups')
        .filter(`startsWith(displayName,'${escapeODataString(query)}')`)
        .select('id,displayName')
        .top(GROUP_RESULT_LIMIT)
        .get() as IGraphGroupsResponse;
      const results = (response.value ?? [])
        .map(toEntraGroup)
        .filter((group): group is IEntraGroup => !!group);

      if (searchRequestIdRef.current === requestId) setGroups(results);
      return results;
    } catch (searchError) {
      const resolvedError = toError(searchError);
      if (searchRequestIdRef.current === requestId) {
        setGroups([]);
        setError(resolvedError);
      }
      return [];
    } finally {
      if (searchRequestIdRef.current === requestId) setIsLoading(false);
    }
  }, [context]);

  const checkCurrentUserMembership = useCallback(async (
    groupIds: readonly string[],
  ): Promise<string[]> => {
    const normalizedGroupIds = normalizeGroupIds(groupIds);
    if (normalizedGroupIds.length === 0) return [];
    if (!context) throw new Error('Microsoft 365 context is required to check Entra group membership.');

    const graphClient = await context.msGraphClientFactory.getClient('3') as IGraphClient;
    const memberGroupIds: string[] = [];

    for (let index = 0; index < normalizedGroupIds.length; index += GROUP_MEMBERSHIP_BATCH_SIZE) {
      const result = await graphClient
        .api('/me/checkMemberGroups')
        .post({
          groupIds: normalizedGroupIds.slice(index, index + GROUP_MEMBERSHIP_BATCH_SIZE),
        }) as ICheckMemberGroupsResponse;
      memberGroupIds.push(...(result.value ?? []));
    }

    return normalizeGroupIds(memberGroupIds);
  }, [context]);

  return {
    groups,
    isLoading,
    error,
    searchGroups,
    checkCurrentUserMembership,
  };
};