import * as React from "react";

import { Caption1, ProgressBar } from "@fluentui/react-components";
import { EMessageType } from "../../../../constants/EMessageTypes";
import { ShowMessage } from "../../../ShowMessage";
import { Stack as Stack } from "../../../Stack";
import { useCallback, useEffect, useRef, useState } from "react";

import { IDirectReport } from "../../models/IUserData";
import { PAGE_SIZE } from "../../constants/constants";
import { PersonCard } from "../PersonCard/PersonCard";
import { appGlobalStateAtom } from "../../atoms/appGlobalState";
import { useAtomValue } from "jotai";
import { useOrganizationChartData } from "../../hooks/useOrganizationChartData";
import { getCurrentUserId } from "../../hooks/getCurrentUserId";
import { useRenderPeersStyles } from "./useRenderPeersStyles";

export type { IRenderPeersProps } from './IRenderPeersProps';
import type { IRenderPeersProps } from './IRenderPeersProps';

export const RenderPeers: React.FunctionComponent<IRenderPeersProps> = () => {
  const appglobalstate = useAtomValue(appGlobalStateAtom);
  const { context,   selectedUser } = appglobalstate;
 

  const styles = useRenderPeersStyles();

  const { loadMorePeers,   } = useOrganizationChartData({ context });

  const [allPeers, setAllPeers] = useState<IDirectReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined
  );
  const [error, setError] = useState<string | undefined>(undefined);

  const containerRef = useRef<HTMLDivElement>(null);
  const isScrollLoadingRef = useRef<boolean>(false);
  const scrollDebounceTimeoutRef = useRef<any | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadPeers = async (): Promise<void> => {
      const selectedId =
        (selectedUser as { id?: string } | undefined)?.id ?? "";
      if (!selectedId) {
        setAllPeers([]);
        setHasMore(false);
        return;
      }

      setIsLoading(true);
      setError(undefined);
      try {
        const peersResults = await loadMorePeers(
          selectedId,
          PAGE_SIZE,
          undefined
        );
        if (cancelled) return;

        if (peersResults.peers && peersResults.peers.length > 0) {
          setAllPeers(peersResults.peers);
          setHasMore(peersResults.hasMore); // Default page size assumption
        } else {
          setAllPeers([]);
          setHasMore(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadPeers();

    return () => {
      cancelled = true;
    };
  }, [selectedUser, loadMorePeers]);

  const currentUserId = getCurrentUserId(context);
  const isCurrentUser = React.useCallback(
    (userId: string) => userId === currentUserId,
    [currentUserId]
  );

  const loadMoreData = useCallback(async () => {
    if (isLoading || !hasMore || error || isScrollLoadingRef.current) {
      return;
    }

    if (!selectedUser?.id) {
      return;
    }

    try {
      setIsLoading(true);
      isScrollLoadingRef.current = true;

      const result = await loadMorePeers(
        selectedUser.id,
        PAGE_SIZE, // Page size
        nextPageToken
      );

      setAllPeers((prev) => [...prev, ...result.peers]);
      setHasMore(result.hasMore);
      setNextPageToken(result.nextPageToken);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load more peers";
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
    selectedUser?.id,
    loadMorePeers,
    nextPageToken,
  ]);

  const checkShouldLoadMore = useCallback(() => {
    if (!containerRef.current || isLoading || !hasMore || error) {
      return false;
    }

    if (isScrollLoadingRef.current) {
      return false;
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

    return scrollPercentage >= 0.9;
  }, [isLoading, hasMore, error]);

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
       {selectedUser?.displayName} also works with  ({allPeers.length}  )
      </Caption1>

      <div ref={containerRef} className={styles.scrollContainer}>
        <div className={styles.gridContainer}>
          {allPeers.map((peer) => (
            <Stack key={peer.id} padding="0px">
              <PersonCard
                person={peer}
                isCurrentUser={isCurrentUser(peer.id)}
                isManager={false}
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
