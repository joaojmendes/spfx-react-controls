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
import { useRenderPeersStyles } from "./useRenderPeersStyles";
import type { IPerson } from "../../models/IPerson";
import type { IPeoplePage } from "../../models/IPeoplePage";
import type { IOrganizationChartStrings } from "../../models/IOrganizationChartStrings";
import type { TPersonCardActions } from "../../models/TPersonCardActions";

export interface IRenderPeersProps {
  /** Focal person whose peers (same manager) are listed. */
  userId?: string;
  /** Focal person display name for the section heading. */
  displayName?: string;
  pageSize?: number;
  loadMorePeers: (
    userId?: string,
    pageToken?: string,
    pageSize?: number,
  ) => Promise<IPeoplePage<IPerson> | undefined>;
  currentUserId?: string;
  onSelect?: (person: IPerson) => void;
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
  context?: BaseComponentContext;
}

export const RenderPeers: React.FunctionComponent<
  React.PropsWithChildren<IRenderPeersProps>
> = (props) => {
  const {
    userId,
    displayName,
    pageSize,
    loadMorePeers,
    currentUserId,
    onSelect,
    actions,
    strings,
    context,
  } = props;

  const styles = useRenderPeersStyles();

  // State for infinite scroll
  const [allPeers, setAllPeers] = useState<IPerson[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | undefined>(undefined);

  // Refs for infinite scroll
  const containerRef = useRef<HTMLDivElement>(null);
  const isScrollLoadingRef = useRef<boolean>(false);
  const scrollDebounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Initialize peers for the focal person; reloads when the focal person
  // changes (the source effect ran once on mount).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const peersResults = await loadMorePeers(
        userId || "",
        undefined,
        pageSize,
      );
      if (cancelled) return;
      if (peersResults && peersResults.items.length > 0) {
        setAllPeers(peersResults.items);
        setHasMore(peersResults.hasMore);
        setNextPageToken(peersResults.nextPageToken);
      } else {
        setAllPeers([]);
        setHasMore(false);
        setNextPageToken(undefined);
      }
      setError(undefined);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, pageSize, loadMorePeers]);

  const isCurrentUser = React.useCallback(
    (personId: string) => personId === currentUserId,
    [currentUserId],
  );

  // Load more peers function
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

      const result = await loadMorePeers(userId, nextPageToken, pageSize);

      if (result) {
        setAllPeers((prev) => [...prev, ...result.items]);
        setHasMore(result.hasMore);
        setNextPageToken(result.nextPageToken);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load more peers";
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
    loadMorePeers,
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

  if (!allPeers || allPeers.length === 0) {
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
        {`${displayName} ${strings.alsoWorksWith} (${allPeers.length})`}
      </Caption1>

      <div ref={containerRef} className={styles.scrollContainer}>
        <div className={styles.gridContainer}>
          {allPeers.map((peer) => (
            <Stack key={peer.id} padding="0px">
              <PersonCard
                person={peer}
                isCurrentUser={isCurrentUser(peer.id)}
                isManager={false}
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
