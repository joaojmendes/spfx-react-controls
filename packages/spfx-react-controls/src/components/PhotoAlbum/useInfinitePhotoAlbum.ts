'use client';

import * as React from 'react';
import type {
  PhotoAlbumPhoto,
  UseInfinitePhotoAlbumOptions,
  UseInfinitePhotoAlbumResult,
} from './PhotoAlbum.types';

export function useInfinitePhotoAlbum<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>({
  initialPhotos = [],
  loadMore: loadMoreCallback,
  hasMore: resolveHasMore,
}: UseInfinitePhotoAlbumOptions<TPhoto>): UseInfinitePhotoAlbumResult<TPhoto> {
  const [photos, setPhotos] = React.useState<readonly TPhoto[]>(initialPhotos);
  const [status, setStatus] = React.useState<UseInfinitePhotoAlbumResult<TPhoto>['status']>('idle');
  const [error, setError] = React.useState<Error>();
  const [hasMore, setHasMore] = React.useState(true);
  const abortRef = React.useRef<AbortController>();
  const loadingRef = React.useRef(false);

  const loadMore = React.useCallback(async (): Promise<void> => {
    if (loadingRef.current || !hasMore) {
      return;
    }
    loadingRef.current = true;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');
    setError(undefined);

    try {
      const nextPhotos = await loadMoreCallback({
        offset: photos.length,
        photos,
        signal: controller.signal,
      });
      if (controller.signal.aborted) {
        return;
      }
      const combined = [...photos, ...nextPhotos];
      const more = resolveHasMore
        ? resolveHasMore({ photos: combined, lastBatch: nextPhotos })
        : nextPhotos.length > 0;
      setPhotos(combined);
      setHasMore(more);
      setStatus(more ? 'idle' : 'complete');
    } catch (loadError) {
      if (!controller.signal.aborted) {
        setError(loadError instanceof Error ? loadError : new Error('Photos could not be loaded.'));
        setStatus('error');
      }
    } finally {
      loadingRef.current = false;
    }
  }, [hasMore, loadMoreCallback, photos, resolveHasMore]);

  const reset = React.useCallback((): void => {
    abortRef.current?.abort();
    loadingRef.current = false;
    setPhotos(initialPhotos);
    setHasMore(true);
    setError(undefined);
    setStatus('idle');
  }, [initialPhotos]);

  React.useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  return { photos, status, error, hasMore, loadMore, reset };
}
