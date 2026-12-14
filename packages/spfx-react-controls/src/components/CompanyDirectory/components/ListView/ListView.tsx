import * as React from "react";

import { Badge, CardHeader } from "@fluentui/react-components";
import { ShowError } from "../../../ShowError";
import { DetailsList, SelectionMode } from "../../../DetailsList";
import type { IColumn } from "../../../DetailsList/DetailsList.types";
import { useCallback, useEffect, useRef, useState } from "react";

import { ErrorType } from "../../../../types/loggingTypes";

import { RenderNoUsers } from "../RenderNoUsers/RenderNoUsers";
import { ListViewSkeleton } from "./ListViewSkeleton";
import { appGlobalStateAtom } from "../../atoms/appGlobalState";
import { useAtom } from "jotai";

import { useListViewStyles } from "./useListViewStyles";
import { useLogging } from "../../../../hooks/useLogging";
import { useUtils } from "../../hooks/useUtils";
import { PAGE_SIZE } from "../../../OrganizationChart/constants/constants";
import { useGraphAPIs } from "../../hooks/useGraphAPIs";
import { IUserProfile } from "../../model/IUserData";
import { useCardActions, RenderPersonHeader, Actions } from "../../PersonCard";
import { useCompanyDirectoryStrings } from "../../../../hooks/useLocalizationStrings";
import { CustomTooltip } from "../../../CustomTooltip";

export interface IListViewProps {
  onUserSelect?: (user: IUserProfile) => void;
  searchQuery?: string;
  isSearchMode?: boolean;
  onSearchModeChange?: (isSearchMode: boolean) => void;
  onSearchStartedChange?: (isSearchStarted: boolean) => void;
}

export const ListView: React.FunctionComponent<IListViewProps> = ({
  onUserSelect,
  searchQuery: externalSearchQuery,
  isSearchMode: externalIsSearchMode,
  onSearchStartedChange,
}) => {
  const strings = useCompanyDirectoryStrings();
  const { sanitizeUserData } = useUtils();
  const [appGlobalState] = useAtom(appGlobalStateAtom);
  const { context, containerHeight } = appGlobalState;
  const spfxContext = context.custom?.spfxContext ?? context;
  const { getUsers } = useGraphAPIs({ context: spfxContext });
  const { error: logError } = useLogging("CompanyDirectory");
  const { containerStyles, dataGridStyles, cellTextStyles, personCellStyles } =
    useListViewStyles(appGlobalState);
  const maxHeight = containerHeight ? containerHeight : 700;
  const [actionUser, setActionUser] = useState<IUserProfile | null>(null);
  const { executeAction } = useCardActions({
    person: actionUser || ({} as IUserProfile),
  });

  const columns: IColumn<IUserProfile>[] = React.useMemo(
    () => [
      {
        key: "displayName",
        name: strings.name,
        minWidth: 260,
        isResizable: true,
        onRender: (user: IUserProfile) => (
          <div className={personCellStyles}>
            <CardHeader
              header={<RenderPersonHeader person={user} avatarSize={28} />}
              action={
                <Actions
                  person={user}
                  onActionClick={(action: string) => {
                    setActionUser(user);
                    setTimeout(() => {
                      executeAction(action);
                    }, 100);
                  }}
                />
              }
            />
          </div>
        ),
      },
      {
        key: "mail",
        name: strings.email,
        minWidth: 200,
        isResizable: true,
        onRender: (user: IUserProfile) => (
          <>
            {user.mail ? (
              <CustomTooltip content={user?.mail} relationship="label">
                <span className={cellTextStyles}>{user.mail}</span>
              </CustomTooltip>
            ) : (
              <></>
            )}
          </>
        ),
      },
      {
        key: "department",
        name: strings.department,
        minWidth: 200,
        isResizable: true,
        onRender: (user: IUserProfile) => (
          <>
            {user.department ? (
              <CustomTooltip content={user?.department} relationship="label">
                <span className={cellTextStyles}>{user.department}</span>
              </CustomTooltip>
            ) : (
              <></>
            )}
          </>
        ),
      },
      {
        key: "mobilePhone",
        name: strings.mobile,
        minWidth: 200,
        isResizable: true,
        onRender: (user: IUserProfile) => (
          <>
            {user.mobilePhone ? (
              <CustomTooltip content={user?.mobilePhone} relationship="label">
                <span className={cellTextStyles}>{user.mobilePhone}</span>
              </CustomTooltip>
            ) : (
              <></>
            )}
          </>
        ),
      },
      {
        key: "officeLocation",
        name: strings.office,
        minWidth: 200,
        isResizable: true,
        onRender: (user: IUserProfile) => (
          <>
            {user.officeLocation && (
              <CustomTooltip
                content={user?.officeLocation}
                relationship="label"
              >
                <span className={cellTextStyles}>{user.officeLocation}</span>
              </CustomTooltip>
            )}
          </>
        ),
      },
      {
        key: "userType",
        name: strings.userType,
        minWidth: 200,
        isResizable: true,
        onRender: (user: IUserProfile) => {
          if (user.userType === "Guest") {
            return <Badge color="warning">{user.userType}</Badge>;
          }
          return <></>;
        },
      },
    ],
    [context, cellTextStyles, executeAction, strings],
  );

  const [users, setUsers] = useState<IUserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [isSearchMode, setIsSearchMode] = useState<boolean>(false);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState<boolean>(false);

  const isScrollLoadingRef = useRef<boolean>(false);
  const activeLoadRequestIdRef = useRef<number>(0);

  const loadUsers = useCallback(
    async (isInitial: boolean = false, filter?: string) => {
      if (
        (!isInitial && isLoading) ||
        (!hasMore && !isInitial) ||
        (error && !isInitial)
      ) {
        return;
      }

      if (!isInitial && isScrollLoadingRef.current) return;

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

        const pageToken = isInitial ? undefined : nextPageToken;
        const result = await getUsers(pageToken, PAGE_SIZE, filter);

        if (loadRequestId !== activeLoadRequestIdRef.current) {
          return;
        }

        if (isInitial) {
          setUsers(result.users);
        } else {
          setUsers((prev) => [...prev, ...result.users]);
        }
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      } catch (err) {
        if (loadRequestId !== activeLoadRequestIdRef.current) {
          return;
        }

        const errorMessage =
          err instanceof Error ? err.message : "Failed to load users";
        setError(errorMessage);
        setHasMore(false);
        logError(
          "Error loading users",
          err as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            isInitial,
            pageToken: isInitial ? undefined : nextPageToken,
            errorMessage,
            filter: filter ? "present" : "undefined",
          }),
        );
      } finally {
        if (loadRequestId === activeLoadRequestIdRef.current) {
          setIsLoading(false);
        }
        isScrollLoadingRef.current = false;
      }
    },
    [isLoading, hasMore, error, nextPageToken, getUsers, logError],
  );

  const handleSearch = useCallback(
    async (searchQuery: string) => {
      try {
        setIsSearchMode(true);
        setSearchQuery(searchQuery);
        setUsers([]);
        setHasMore(true);
        setNextPageToken(undefined);
        setError(undefined);

        await loadUsers(true, searchQuery);
      } catch (error) {
        logError(
          "Failed to execute search",
          error as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({
            component: "ListView",
            operation: "handleSearch",
            searchQuery: searchQuery?.substring(0, 100),
          }),
        );

        setError(strings.searchFailed);
      } finally {
        onSearchStartedChange?.(false);
      }
    },
    [loadUsers, logError, onSearchStartedChange, strings.searchFailed],
  );

  useEffect(() => {
    if (externalSearchQuery && externalSearchQuery !== searchQuery) {
      handleSearch(externalSearchQuery).catch((error) => {
        logError("Failed to execute external search", error, ErrorType.SYSTEM, {
          component: "ListView",
          operation: "externalSearch",
          searchQuery: externalSearchQuery,
        });
      });
    } else if (!externalIsSearchMode && isSearchMode) {
      onSearchStartedChange?.(false);
      setIsSearchMode(false);
      setSearchQuery("");

      setUsers([]);
      setHasMore(true);
      setNextPageToken(undefined);
      setError(undefined);

      isScrollLoadingRef.current = false;

      loadUsers(true).catch((error) => {
        logError(
          "Failed to reload users after clearing search",
          error,
          ErrorType.SYSTEM,
          {
            component: "ListView",
            operation: "clearSearch",
          },
        );
      });
    }
  }, [
    externalSearchQuery,
    externalIsSearchMode,
    searchQuery,
    isSearchMode,
    handleSearch,
    loadUsers,
    logError,
    onSearchStartedChange,
  ]);

  const handleScroll = useCallback(() => {
    if (hasMore && !isLoading && !isScrollLoadingRef.current) {
      const filter = isSearchMode ? searchQuery : undefined;
      loadUsers(false, filter).catch((scrollError) => {
        logError(
          "Failed to load more users from infinite scroll",
          scrollError,
          ErrorType.SYSTEM,
          {
            component: "ListView",
            operation: "infiniteScroll",
            isSearchMode,
            searchQuery: isSearchMode ? searchQuery : undefined,
          },
        );
      });
    }
  }, [hasMore, isLoading, isSearchMode, searchQuery, loadUsers, logError]);

  useEffect(() => {
    const loadInitialUsers = async (): Promise<void> => {
      if (!context || hasInitiallyLoaded) return;
      setHasInitiallyLoaded(true);
      setIsLoading(true);
      try {
        const result = await getUsers(undefined, PAGE_SIZE, undefined);
        setUsers(result.users);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
        setError(undefined);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to load users";
        setError(errorMessage);
        setHasMore(false);
        setHasInitiallyLoaded(false);
        logError(
          "Failed to load initial users in useEffect",
          error as Error,
          ErrorType.SYSTEM,
          sanitizeUserData({ component: "ListView", operation: "initialLoad" }),
        );
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialUsers().catch((err) => {
      logError(
        "Failed to load initial users in catch block",
        err as Error,
        ErrorType.SYSTEM,
        sanitizeUserData({
          component: "ListView",
          operation: "initialLoadCatch",
          errorMessage: (err as Error)?.message,
        }),
      );
    });
  }, [context, hasInitiallyLoaded, getUsers, logError]);

  if (!context) return null;

  if (error) {
    return <ShowError title={strings.userLoadingError} message={error} />;
  }

  return (
    <div className={containerStyles}>
      <div className={dataGridStyles}>
        <DetailsList<IUserProfile>
          items={users}
          columns={columns}
          getKey={(user) => user.id}
          height={maxHeight}
          enableVirtualization={true}
          rowHeight={50}
          selectionMode={SelectionMode.none}
          onItemInvoked={(user) => {
            if (onUserSelect) {
              onUserSelect(user);
            }
          }}
          isLoading={isLoading}
          loadingMessage={<ListViewSkeleton rows={5} hasTeamsContext={false} />}
          emptyState={<RenderNoUsers isSearchMode={isSearchMode} />}
          enableInfiniteScroll={true}
          onLoadMore={handleScroll}
          hasNextPage={hasMore}
          isLoadingMore={isLoading}
        />
      </div>
    </div>
  );
};
