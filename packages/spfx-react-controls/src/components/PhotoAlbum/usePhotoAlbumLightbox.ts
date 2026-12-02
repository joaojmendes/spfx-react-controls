'use client';

import * as React from 'react';
import { clampPhotoAlbumIndex } from './photoAlbumUtils';
import type {
  UsePhotoAlbumLightboxOptions,
  UsePhotoAlbumLightboxResult,
} from './PhotoAlbum.types';

export function usePhotoAlbumLightbox({
  photoCount,
  open: controlledOpen,
  index: controlledIndex,
  defaultIndex = 0,
  onOpenChange,
  onIndexChange,
}: UsePhotoAlbumLightboxOptions): UsePhotoAlbumLightboxResult {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [internalIndex, setInternalIndex] = React.useState(defaultIndex);
  const open = controlledOpen ?? internalOpen;
  const index = clampPhotoAlbumIndex(controlledIndex ?? internalIndex, photoCount);

  const setOpen = React.useCallback(
    (nextOpen: boolean): void => {
      if (controlledOpen === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [controlledOpen, onOpenChange],
  );

  const setIndex = React.useCallback(
    (nextIndex: number): void => {
      const normalized = clampPhotoAlbumIndex(nextIndex, photoCount);
      if (controlledIndex === undefined) {
        setInternalIndex(normalized);
      }
      onIndexChange?.(normalized);
    },
    [controlledIndex, onIndexChange, photoCount],
  );

  const openAt = React.useCallback(
    (nextIndex: number): void => {
      setIndex(nextIndex);
      setOpen(true);
    },
    [setIndex, setOpen],
  );
  const previous = React.useCallback((): void => setIndex(index - 1), [index, setIndex]);
  const next = React.useCallback((): void => setIndex(index + 1), [index, setIndex]);

  React.useEffect(() => {
    if (photoCount === 0 && open) {
      setOpen(false);
    }
  }, [open, photoCount, setOpen]);

  return { open, index, setOpen, setIndex, openAt, previous, next };
}
