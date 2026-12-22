import type * as React from 'react';
import type {
  PhotoAlbumComponentProps,
  PhotoAlbumLayoutModel,
  PhotoAlbumLayoutTrack,
  PhotoAlbumPhoto,
  PhotoAlbumRenderers,
  PhotoAlbumResponsiveSizes,
} from './PhotoAlbum.types';

/** Props of one PhotoAlbum layout track. */
export interface PhotoAlbumTrackProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  track: PhotoAlbumLayoutTrack<TPhoto>;
  trackIndex: number;
  model: PhotoAlbumLayoutModel<TPhoto>;
  sizes?: PhotoAlbumResponsiveSizes;
  renderers?: PhotoAlbumRenderers<TPhoto>;
  componentsProps?: PhotoAlbumComponentProps<TPhoto>;
  onPhotoClick?: (event: React.MouseEvent<HTMLElement>, index: number) => void;
}