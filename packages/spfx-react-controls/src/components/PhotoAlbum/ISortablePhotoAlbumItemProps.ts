import type * as React from 'react';
import type {
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
} from './PhotoAlbum.types';

/** Props of the drag-sortable PhotoAlbum item wrapper. */
export interface SortablePhotoAlbumItemProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  id: string;
  context: PhotoAlbumPhotoContext<TPhoto>;
  wrapperProps: React.HTMLAttributes<HTMLDivElement>;
  renderWrapper?: PhotoAlbumRenderers<TPhoto>["wrapper"];
  disabled?: boolean;
  label: string;
}