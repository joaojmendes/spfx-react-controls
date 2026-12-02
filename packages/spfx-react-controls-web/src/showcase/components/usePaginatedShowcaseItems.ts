import React from 'react';

export interface IPaginatedShowcaseItemsResult<TItem> {
  items: TItem[];
  hasNextPage: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
  reset: () => void;
}

export const usePaginatedShowcaseItems = <TItem,>(
  allItems: TItem[],
  pageSize: number,
  delayMs = 600,
): IPaginatedShowcaseItemsResult<TItem> => {
  const [visibleCount, setVisibleCount] = React.useState(
    Math.min(pageSize, allItems.length),
  );
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const loadMoreTimerRef = React.useRef<number | null>(null);

  const clearLoadMoreTimer = React.useCallback((): void => {
    if (loadMoreTimerRef.current !== null) {
      window.clearTimeout(loadMoreTimerRef.current);
      loadMoreTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearLoadMoreTimer, [clearLoadMoreTimer]);

  React.useEffect(() => {
    setVisibleCount((current) => Math.min(Math.max(current, pageSize), allItems.length));
  }, [allItems.length, pageSize]);

  const hasNextPage = visibleCount < allItems.length;

  const items = React.useMemo(
    () => allItems.slice(0, visibleCount),
    [allItems, visibleCount],
  );

  const loadMore = React.useCallback((): void => {
    if (isLoadingMore || !hasNextPage) {
      return;
    }

    setIsLoadingMore(true);
    loadMoreTimerRef.current = window.setTimeout(() => {
      setVisibleCount((current) => Math.min(current + pageSize, allItems.length));
      setIsLoadingMore(false);
      loadMoreTimerRef.current = null;
    }, delayMs);
  }, [allItems.length, delayMs, hasNextPage, isLoadingMore, pageSize]);

  const reset = React.useCallback((): void => {
    clearLoadMoreTimer();
    setIsLoadingMore(false);
    setVisibleCount(Math.min(pageSize, allItems.length));
  }, [allItems.length, clearLoadMoreTimer, pageSize]);

  return {
    items,
    hasNextPage,
    isLoadingMore,
    loadMore,
    reset,
  };
};