'use client';

import * as React from 'react';
import { PHOTO_ALBUM_INFINITE_SCROLL_LOAD_THRESHOLD } from './photoAlbumConstants';

interface UseInfinitePhotoAlbumScrollOptions {
  hasMore: boolean;
  loading: boolean;
  error?: Error;
  loadMore: () => Promise<void> | void;
}

export function useInfinitePhotoAlbumScroll({
  hasMore,
  loading,
  error,
  loadMore,
}: UseInfinitePhotoAlbumScrollOptions): React.UIEventHandler<HTMLDivElement> {
  const loadRequestedRef = React.useRef(false);

  React.useEffect(() => {
    if (!loading) {
      loadRequestedRef.current = false;
    }
  }, [loading]);

  return React.useCallback((event: React.UIEvent<HTMLDivElement>): void => {
    if (!hasMore || loading || error || loadRequestedRef.current) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollHeight <= clientHeight) {
      return;
    }

    const scrollProgress = (scrollTop + clientHeight) / scrollHeight;
    if (scrollProgress < PHOTO_ALBUM_INFINITE_SCROLL_LOAD_THRESHOLD) {
      return;
    }

    loadRequestedRef.current = true;
    void Promise.resolve(loadMore())
      .catch(() => undefined)
      .finally(() => {
        loadRequestedRef.current = false;
      });
  }, [error, hasMore, loadMore, loading]);
}
