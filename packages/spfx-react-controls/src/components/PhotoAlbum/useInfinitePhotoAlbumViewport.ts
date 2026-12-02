'use client';

import * as React from 'react';

interface UseInfinitePhotoAlbumViewportOptions {
  enabled: boolean;
  sentinelRef: React.RefObject<HTMLDivElement>;
  hasMore: boolean;
  loading: boolean;
  error?: Error;
  loadMore: () => Promise<void> | void;
}

export function useInfinitePhotoAlbumViewport({
  enabled,
  sentinelRef,
  hasMore,
  loading,
  error,
  loadMore,
}: UseInfinitePhotoAlbumViewportOptions): boolean {
  const loadRequestedRef = React.useRef<boolean>(false);
  const [observerUnavailable, setObserverUnavailable] = React.useState<boolean>(false);

  React.useEffect(() => {
    const observerWindow = sentinelRef.current?.ownerDocument.defaultView;

    setObserverUnavailable(
      enabled && typeof observerWindow?.IntersectionObserver === 'undefined',
    );
  }, [enabled, sentinelRef]);

  React.useEffect(() => {
    if (!loading) {
      loadRequestedRef.current = false;
    }
  }, [loading]);

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    const Observer = sentinel?.ownerDocument.defaultView?.IntersectionObserver;
    if (
      !enabled
      || !sentinel
      || !hasMore
      || loading
      || error
      || typeof Observer === 'undefined'
    ) {
      return undefined;
    }

    const observer = new Observer((entries) => {
      if (
        loadRequestedRef.current
        || !entries.some((entry) => entry.isIntersecting)
      ) {
        return;
      }

      loadRequestedRef.current = true;
      void Promise.resolve()
        .then(loadMore)
        .catch(() => undefined)
        .finally(() => {
          loadRequestedRef.current = false;
        });
    }, { root: null, threshold: 0 });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, error, hasMore, loadMore, loading, sentinelRef]);

  return observerUnavailable;
}
