// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Caption1, ProgressBar } from "@fluentui/react-components";
import type { BaseComponentContext } from "@microsoft/sp-component-base";

import { EMessageType } from "../../constants/EMessageTypes";
import { ShowMessage } from "../ShowMessage";
import { StackV2 as Stack } from "../Stack";
import { PersonCard } from "./PersonCard";
import { useRenderDirectReportsStyles } from "./useRenderDirectReportsStyles";
import type { IPerson } from "../../models/IPerson";
import type { IPeoplePage } from "../../models/IPeoplePage";
import type { IOrganizationChartStrings } from "../../models/IOrganizationChartStrings";
import type { TPersonCardActions } from "../../models/TPersonCardActions";

export interface IRenderDirectReportsProps {
  /** Focal person id whose direct reports are listed. */
  userId?: string;
  pageSize?: number;
  loadMoreDirectReports: (
    userId?: string,
    pageToken?: string,
    pageSize?: number,
  ) => Promise<IPeoplePage<IPerson> | undefined>;
  /** Per-report direct-report counts (automatic mode only). */
  getTotalDirectReports?: (userId?: string) => Promise<number>;
  currentUserId?: string;
  onSelect?: (person: IPerson) => void;
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
  context?: BaseComponentContext;
  containerHeight?: number;
}

export const RenderDirectReports: React.FunctionComponent<
  React.PropsWithChildren<IRenderDirectReportsProps>
> = (props) => {
  const {
    userId,
    pageSize,
    loadMoreDirectReports,
    getTotalDirectReports,
    currentUserId,
    onSelect,
    actions,
    strings,
    context,
    containerHeight,
  } = props;

  const styles = useRenderDirectReportsStyles(containerHeight);

  // State for infinite scroll
  const [allDirectReports, setAllDirectReports] = useState<IPerson[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | undefined>(undefined);

  // State for tracking direct reports count for each user
  const [userDirectReportsCount, setUserDirectReportsCount] = useState<
    Map<string, number>
  >(new Map());

  // Refs for infinite scroll
  const containerRef = useRef<HTMLDivElement>(null);
  const isScrollLoadingRef = useRef<boolean>(false);
  const scrollDebounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Initialize direct reports from the focal person; reloads when the
  // focal person changes (the source effect ran once on mount).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const directReportsResults = await loadMoreDirectReports(
        userId || "",
        undefined,
        pageSize,
      );
      if (cancelled) return;
      if (directReportsResults && directReportsResults.items.length > 0) {
        setAllDirectReports(directReportsResults.items);
        setHasMore(directReportsResults.hasMore);
        setNextPageToken(directReportsResults.nextPageToken);
      } else {
        setAllDirectReports([]);
        setHasMore(false);
        setNextPageToken(undefined);
      }
      setError(undefined);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, pageSize, loadMoreDirectReports]);

  // Check which direct reports have their own direct reports (parallel execution for performance)
  useEffect(() => {
    if (allDirectReports.length === 0 || !getTotalDirectReports) {
      return;
    }

    let cancelled = false;
    const checkDirectReportsInParallel = async (): Promise<void> => {
      try {
        const checkPromises = allDirectReports.map(async (report) => {
          try {
            const count = await getTotalDirectReports(report.id);
            return { userId: report.id, count };
          } catch (caught) {
            console.warn(
              `Failed to check direct reports for user ${report.id}:`,
              caught,
            );
            return { userId: report.id, count: 0 };
          }
        });

        const results = await Promise.all(checkPromises);
        if (cancelled) return;

        setUserDirectReportsCount((prevMap) => {
          const newMap = new Map(prevMap);
          results.forEach(({ userId: reportId, count }) => {
            newMap.set(reportId, count);
          });
          return newMap;
        });
      } catch (caught) {
        console.error("Error checking direct reports:", caught);
      }
    };

    checkDirectReportsInParallel();
    return () => {
      cancelled = true;
    };
  }, [allDirectReports, getTotalDirectReports]);

  const isCurrentUser = React.useCallback(
    (personId: string) => personId === currentUserId,
    [currentUserId],
  );

  // Load more direct reports function
  const loadMoreData = useCallback(async () => {
    if (isLoading || !hasMore || error || isScrollLoadingRef.current) {
      return;
    }

    if (!userId) {
      return;
    }

    try {
      setIsLoading(true);
      isScrollLoadingRef.current = true;

      const result = await loadMoreDirectReports(
        userId,
        nextPageToken,
        pageSize,
      );

      if (result) {
        setAllDirectReports((prev) => [...prev, ...result.items]);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load more direct reports";
      setError(errorMessage);
      setHasMore(false);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        isScrollLoadingRef.current = false;
      }, 300);
    }
  }, [
    isLoading,
    hasMore,
    error,
    userId,
    loadMoreDirectReports,
    nextPageToken,
    pageSize,
  ]);

  // Check if we need to load more data
  const checkShouldLoadMore = useCallback(() => {
    if (!containerRef.current || isLoading || !hasMore || error) {
      return false;
    }

    if (isScrollLoadingRef.current) {
      return false;
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    // Load more when we're 90% down the page
    return scrollPercentage >= 0.9;
  }, [isLoading, hasMore, error]);

  // Handle scroll event
  const handleScroll = useCallback(() => {
    if (scrollDebounceTimeoutRef.current) {
      clearTimeout(scrollDebounceTimeoutRef.current);
    }

    scrollDebounceTimeoutRef.current = setTimeout(() => {
      if (checkShouldLoadMore()) {
        loadMoreData().catch(console.error);
      }
    }, 200);
  }, [checkShouldLoadMore, loadMoreData]);

  // Set up scroll event listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scrollHandler = (): void => {
      handleScroll();
    };

    container.addEventListener("scroll", scrollHandler, { passive: true });

    return (): void => {
      container.removeEventListener("scroll", scrollHandler);
      if (scrollDebounceTimeoutRef.current) {
        clearTimeout(scrollDebounceTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  if (!allDirectReports || allDirectReports.length === 0) {
    return <></>;
  }

  return (
    <>
      <Caption1
        style={{
          fontWeight: 600,
          marginBottom: 10,
          marginTop: 10,
          paddingLeft: 20,
          paddingRight: 20,
          display: "inline-flex",
        }}
      >
        {`${strings.showingDirectReports} (${allDirectReports.length})`}
      </Caption1>
      <div ref={containerRef} className={styles.scrollContainer}>
        <div className={styles.gridContainer}>
          {allDirectReports.map((report) => (
            <Stack key={report.id} padding="0px">
              <PersonCard
                person={report}
                isCurrentUser={isCurrentUser(report.id)}
                isManager={false}
                totalDirectReports={userDirectReportsCount.get(report.id) || 0}
                onSelect={onSelect}
                actions={actions}
                strings={strings}
                context={context}
              />
            </Stack>
          ))}

          {isLoading && (
            <div className={styles.loadingContainer}>
              <ProgressBar />
            </div>
          )}

          {error && (
            <div className={styles.statusContainer}>
              <ShowMessage message={error} messageType={EMessageType.INFO} />
            </div>
          )}
        </div>
      </div>
    </>
  );
};
