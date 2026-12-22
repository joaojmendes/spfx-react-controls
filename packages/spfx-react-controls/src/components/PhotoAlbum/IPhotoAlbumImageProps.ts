import type * as React from 'react';
import type {
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
} from './PhotoAlbum.types';

/** Props of the PhotoAlbum image renderer. */
export interface PhotoAlbumImageProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  context: PhotoAlbumPhotoContext<TPhoto>;
  imageProps: React.ImgHTMLAttributes<HTMLImageElement> & { src: string };
  renderImage?: PhotoAlbumRenderers<TPhoto>['image'];
  className?: string;
}