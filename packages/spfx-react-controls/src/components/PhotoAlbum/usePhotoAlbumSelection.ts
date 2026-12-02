'use client';

import * as React from 'react';
import {
  getPhotoAlbumSelectionId,
  normalizePhotoAlbumSelection,
} from './photoAlbumSelectionUtils';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';
import type {
  UsePhotoAlbumSelectionOptions,
  UsePhotoAlbumSelectionResult,
} from './PhotoAlbumSelection.types';

export function usePhotoAlbumSelection<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>({
  photos,
  mode,
  selectedPhotoIds: controlledPhotoIds,
  defaultSelectedPhotoIds = [],
  getPhotoId,
  onSelectionChange,
}: UsePhotoAlbumSelectionOptions<TPhoto>): UsePhotoAlbumSelectionResult<TPhoto> {
  const [uncontrolledPhotoIds, setUncontrolledPhotoIds] = React.useState<readonly string[]>(
    defaultSelectedPhotoIds,
  );
  const isControlled = controlledPhotoIds !== undefined;
  const photoEntries = React.useMemo(
    () => photos.map((photo, index) => ({
      photo,
      photoId: getPhotoAlbumSelectionId(photo, index, getPhotoId),
      index,
    })),
    [getPhotoId, photos],
  );
  const availablePhotoIds = React.useMemo(
    () => new Set(photoEntries.map(({ photoId }) => photoId)),
    [photoEntries],
  );
  const selectedPhotoIds = React.useMemo(
    () => normalizePhotoAlbumSelection(
      controlledPhotoIds ?? uncontrolledPhotoIds,
      availablePhotoIds,
      mode,
    ),
    [availablePhotoIds, controlledPhotoIds, mode, uncontrolledPhotoIds],
  );
  const selectedPhotoIdSet = React.useMemo(
    () => new Set(selectedPhotoIds),
    [selectedPhotoIds],
  );
  const selectedPhotos = React.useMemo(
    () => photoEntries
      .filter(({ photoId }) => selectedPhotoIdSet.has(photoId))
      .map(({ photo }) => photo),
    [photoEntries, selectedPhotoIdSet],
  );

  const commitSelection = React.useCallback((
    photo: TPhoto,
    index: number,
    selected: boolean,
  ): void => {
    const photoId = getPhotoAlbumSelectionId(photo, index, getPhotoId);
    const nextPhotoIds = mode === 'single'
      ? [photoId]
      : selected
        ? [...selectedPhotoIds, photoId]
        : selectedPhotoIds.filter((selectedPhotoId) => selectedPhotoId !== photoId);
    const normalizedPhotoIds = normalizePhotoAlbumSelection(
      nextPhotoIds,
      availablePhotoIds,
      mode,
    );
    if (
      normalizedPhotoIds.length === selectedPhotoIds.length
      && normalizedPhotoIds.every((selectedPhotoId, selectedIndex) => (
        selectedPhotoId === selectedPhotoIds[selectedIndex]
      ))
    ) {
      return;
    }
    if (!isControlled) {
      setUncontrolledPhotoIds(normalizedPhotoIds);
    }
    const normalizedPhotoIdSet = new Set(normalizedPhotoIds);
    onSelectionChange?.(normalizedPhotoIds, {
      mode,
      photo,
      photoId,
      selected,
      selectedPhotoIds: normalizedPhotoIds,
      selectedPhotos: photoEntries
        .filter((entry) => normalizedPhotoIdSet.has(entry.photoId))
        .map((entry) => entry.photo),
    });
  }, [
    availablePhotoIds,
    getPhotoId,
    isControlled,
    mode,
    onSelectionChange,
    photoEntries,
    selectedPhotoIds,
  ]);

  const isSelected = React.useCallback((photo: TPhoto, index: number): boolean => (
    selectedPhotoIdSet.has(getPhotoAlbumSelectionId(photo, index, getPhotoId))
  ), [getPhotoId, selectedPhotoIdSet]);

  const selectPhoto = React.useCallback((photo: TPhoto, index: number): void => {
    commitSelection(photo, index, true);
  }, [commitSelection]);

  const togglePhoto = React.useCallback((photo: TPhoto, index: number): void => {
    commitSelection(photo, index, !isSelected(photo, index));
  }, [commitSelection, isSelected]);

  return {
    selectedPhotoIds,
    selectedPhotos,
    isSelected,
    selectPhoto,
    togglePhoto,
  };
}
