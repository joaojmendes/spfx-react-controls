import * as React from 'react';

import { useLogging } from '../../../../hooks/useLogging';
import { ErrorType } from '../../../../types/loggingTypes';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ProgressBar } from '@fluentui/react-components';

import { SkeletonCards } from './SkeletonCards';
import { appGlobalStateAtom } from '../../atoms/appGlobalState';
import { sortBy } from 'lodash';
import { useAtom } from 'jotai';

import { useGridViewStyles } from './useGridViewStyles';
import { useUtils } from '../../hooks/useUtils';
import { PAGE_SIZE } from '../../../OrganizationChart/constants/constants';
import { useGraphAPIs } from '../../hooks/useGraphAPIs';
import { IUserProfile } from '../../model/IUserData';
import { PersonCard } from '../../PersonCard';
import { RenderNoUsers } from '../RenderNoUsers/RenderNoUsers';
import { useCompanyDirectoryStrings } from '../../../../hooks/useLocalizationStrings';

export interface IGridViewProps {
  onUserSelect?: (user: IUserProfile) => void;
  searchQuery?: string;
  isSearchMode?: boolean;
  onSearchModeChange?: (isSearchMode: boolean) => void;
  onSearchStartedChange?: (isSearchStarted: boolean) => void;
}

export const GridView: React.FunctionComponent<IGridViewProps> = ({
  searchQuery: externalSearchQuery,
  isSearchMode: externalIsSearchMode = false,
  onSearchStartedChange,
}) => {
  const [appGlobalState] = useAtom(appGlobalStateAtom);
  const { context } = appGlobalState;
  const spfxContext = context.custom?.spfxContext ?? context;
  const { getUsers } = useGraphAPIs({ context: spfxContext });
  const { error: logError } = useLogging('CompanyDirectory');
  const strings = useCompanyDirectoryStrings();
  const { containerStyles, loadingStyles } = useGridViewStyles(appGlobalState);
  const { sanitizeUserData } = useUtils();

  const [users, setUsers] = useState<IUserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [error, setError] = useState<string | undefined>(undefined);
  const hasMoreRef = useRef<boolean>(true);
  const nextPageTokenRef = useRef<string | undefined>(undefined);

  const [searchQuery, setSearchQuery] = useState<string>(
    externalSearchQuery || ''
  );

  const [isSearchMode, setIsSearchMode] =
    useState<boolean>(externalIsSearchMode);

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState<boolean>(false);

  const isScrollLoadingRef = useRef<boolean>(false);
  const scrollDebounceTimeoutRef = useRef<any | null>(null);
  const activeLoadRequestIdRef = useRef<number>(0);

  const loadUsers = useCallback(
    async (isInitial: boolean = false, filter?: string) => {
      if (
        (!isInitial && isLoading) ||
        (!hasMoreRef.current && !isInitial) ||
        (error && !isInitial)
      ) {
        return;
      }

      if (!isInitial && isScrollLoadingRef.current) {
        return;
      }

      const loadRequestId = activeLoadRequestIdRef.current + 1;
      activeLoadRequestIdRef.current = loadRequestId;

      try {
        setIsLoading(true);
        if (!isInitial) {
          isScrollLoadingRef.current = true;
        }

        if (isInitial) {
          setError(undefined);
        }

        const pageToken = isInitial ? undefined : nextPageTokenRef.current;
        const result = await getUsers(pageToken, PAGE_SIZE, filter);

        if (loadRequestId !== activeLoadRequestIdRef.current) {
          return;
        }

        if (isInitial) {
          setUsers(sortBy(result.users, ['displayName']));
        } else {
          setUsers((prev) => [
            ...prev,
            ...sortBy(result.users, ['displayName']),
          ]);
        }

        hasMoreRef.current = result.hasMore;
        nextPageTokenRef.current = result.nextPageToken;
      } catch (err) {
        if (loadRequestId !== activeLoadRequestIdRef.current) {
          return;
        }

        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load users';
        setError(errorMessage);
        hasMoreRef.current = false; // Stop trying to load more on error

        logError('Error loading users', err as Error, ErrorType.SYSTEM, sanitizeUserData({
            isInitial,
            pageToken: isInitial ? undefined : nextPageTokenRef.current,
            currentUserCount: users?.length || 0,
            errorMessage,
            filter: filter ? 'present' : 'undefined',
            currentUsers: users?.slice(0, 5) || [], // Include sample of users for debugging, but sanitized
          }));
      } finally {
        if (loadRequestId === activeLoadRequestIdRef.current) {
          setIsLoading(false);
        }
        if (!isInitial) {
          setTimeout(() => {
            isScrollLoadingRef.current = false;
          }, 300); // 300ms cooldown period
        }
      }
    },
    [isLoading, error, getUsers, logError]
  );

  const handleSearch = useCallback(
    async (searchQuery: string) => {
      try {
        setIsSearchMode(true);
        setSearchQuery(searchQuery);
        setUsers([]);
        hasMoreRef.current = true;
        nextPageTokenRef.current = undefined;
        setError(undefined);

        await loadUsers(true, searchQuery);
      } catch (error) {
        logError('Failed to execute search', error as Error, ErrorType.SYSTEM, sanitizeUserData({
            component: 'GridView',
            operation: 'handleSearch',
            searchQuery: searchQuery?.substring(0, 100),
          }));

        setError(strings.searchFailed);
      } finally {
        onSearchStartedChange?.(false);
      }
    },
    [loadUsers, logError, onSearchStartedChange, strings.searchFailed]
  );

  useEffect(() => {
    if (externalSearchQuery && externalSearchQuery !== searchQuery) {
      handleSearch(externalSearchQuery).catch((error) => {
        logError('Failed to execute external search', error, ErrorType.SYSTEM, {
            component: 'GridView',
            operation: 'externalSearch',
            searchQuery: externalSearchQuery,
          });
      });
    } else if (!externalIsSearchMode && isSearchMode) {
      onSearchStartedChange?.(false);
      setIsSearchMode(false);
      setSearchQuery('');

      setUsers([]);
      hasMoreRef.current = true;
      nextPageTokenRef.current = undefined;
      setError(undefined);

      isScrollLoadingRef.current = false;
      if (scrollDebounceTimeoutRef.current) {
        clearTimeout(scrollDebounceTimeoutRef.current);
        scrollDebounceTimeoutRef.current = null;
      }

      loadUsers(true).catch((error) => {
        logError('Failed to reload users after clearing search', error, ErrorType.SYSTEM, {
            component: 'GridView',
            operation: 'clearSearch',
          });
      });
    }
  }, [
    externalSearchQuery,
    externalIsSearchMode,
    searchQuery,
    isSearchMode,
    logError,
    loadUsers,
    onSearchStartedChange,
  ]);

  const checkShouldLoadMore = useCallback(() => {
    if (!containerRef.current || isLoading || !hasMoreRef.current || error) {
      return false;
    }

    if (isScrollLoadingRef.current) {
      return false;
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    return scrollPercentage >= 0.9;
  }, [isLoading, error]);

  const loadMoreData = useCallback(() => {
    if (checkShouldLoadMore()) {
      const filter = isSearchMode ? searchQuery : undefined;
      loadUsers(false, filter).catch((scrollError) => {
        logError('Failed to load more users from infinite scroll', scrollError, ErrorType.SYSTEM, {
            component: 'GridView',
            operation: 'infiniteScroll',
            currentUserCount: users?.length || 0,
            isSearchMode,
            searchQuery: isSearchMode ? searchQuery : undefined,
          });
      });
    }
  }, [
    checkShouldLoadMore,
    isSearchMode,
    searchQuery,
    loadUsers,
    logError,
    users?.length,
  ]);

  const handleScroll = useCallback(() => {
    if (scrollDebounceTimeoutRef.current) {
      clearTimeout(scrollDebounceTimeoutRef.current);
    }

    scrollDebounceTimeoutRef.current = setTimeout(() => {
      if (checkShouldLoadMore()) {
        loadMoreData();
      }
    }, 200);
  }, [checkShouldLoadMore, loadMoreData]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !container.clientHeight) return;

    const scrollHandler = (): void => {
      handleScroll();
    };

    container.addEventListener('scroll', scrollHandler, { passive: true });

    return (): void => {
      container.removeEventListener('scroll', scrollHandler);
      if (scrollDebounceTimeoutRef.current) {
        clearTimeout(scrollDebounceTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!context || hasInitiallyLoaded) return;

    setHasInitiallyLoaded(true);
    loadUsers(true).catch((error) => {
      setHasInitiallyLoaded(false); // Reset on error so it can retry
      console.error('Failed to load initial users:', error);
    });
  }, [context, hasInitiallyLoaded]);

  return (
    <div className={containerStyles} ref={containerRef}>
      {/* Show skeleton cards during initial load */}
      {isLoading && users.length === 0 && !error && (
        <SkeletonCards count={12} />
      )}

      {/* Show no users message */}
      {!isLoading && users.length === 0 && hasInitiallyLoaded && !error && (
        <RenderNoUsers isSearchMode={isSearchMode} />
      )}

      {/* Render user cards */}
      {users.map((user) => (
        <PersonCard
          key={user.id}
          person={{
            ...user,
            managerId: user.managerId,
            managers: [],
            level: 0,
            isExpanded: false,
            hasDirectReports: false,
            location: user.officeLocation,
            skills: user.skills,
            aboutMe: user.aboutMe,
            phone: user.mobilePhone || user.businessPhones?.[0],
          }}
          showDetails={true}
          isManager={false}
          isCurrentUser={false}
        />
      ))}

      {/* Loading indicator for infinite scroll */}
      {isLoading && users.length > 0 && (
        <div className={loadingStyles}>
          <ProgressBar />
        </div>
      )}
    </div>
  );
};
