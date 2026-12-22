import type * as React from 'react';
import type {
  PhotoAlbumComponentProps,
  PhotoAlbumLayoutModel,
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
  PhotoAlbumResponsiveSizes,
} from './PhotoAlbum.types';

/** Props of one PhotoAlbum photo item. */
export interface PhotoAlbumPhotoItemProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  context: PhotoAlbumPhotoContext<TPhoto>;
  model: PhotoAlbumLayoutModel<TPhoto>;
  photosCount: number;
  sizes?: PhotoAlbumResponsiveSizes;
  renderers?: PhotoAlbumRenderers<TPhoto>;
  componentsProps?: PhotoAlbumComponentProps<TPhoto>;
  onClick?: React.MouseEventHandler<HTMLElement>;
  wrapperStyle?: React.CSSProperties;
}