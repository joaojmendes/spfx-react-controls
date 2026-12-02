import { getPhotoAlbumPhotoId } from './photoAlbumUtils';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';
import type {
  PhotoAlbumPhotoIdGetter,
  PhotoAlbumSelectionMode,
} from './PhotoAlbumSelection.types';

export function getPhotoAlbumSelectionId<TPhoto extends PhotoAlbumPhoto>(
  photo: TPhoto,
  index: number,
  getPhotoId?: PhotoAlbumPhotoIdGetter<TPhoto>,
): string {
  return getPhotoId?.(photo, index) ?? getPhotoAlbumPhotoId(photo, index);
}

export function normalizePhotoAlbumSelection(
  selectedPhotoIds: readonly string[],
  availablePhotoIds: ReadonlySet<string>,
  mode: PhotoAlbumSelectionMode,
): readonly string[] {
  const selected = Array.from(
    new Set(selectedPhotoIds.filter((photoId) => availablePhotoIds.has(photoId))),
  );
  return mode === 'single' ? selected.slice(0, 1) : selected;
}
