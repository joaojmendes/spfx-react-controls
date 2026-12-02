'use client';

import * as React from 'react';

export interface UseCenteredPhotoAlbumThumbnailsOptions {
  activeIndex: number;
  enabled: boolean;
  open: boolean;
}

export function useCenteredPhotoAlbumThumbnails({
  activeIndex,
  enabled,
  open,
}: UseCenteredPhotoAlbumThumbnailsOptions): React.RefObject<HTMLDivElement> {
  const thumbnailsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!enabled || !open) {
      return;
    }

    const activeThumbnail = thumbnailsRef.current?.querySelector<HTMLElement>(
      `[data-photo-album-thumbnail-index="${activeIndex}"]`,
    );

    activeThumbnail?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeIndex, enabled, open]);

  return thumbnailsRef;
}
