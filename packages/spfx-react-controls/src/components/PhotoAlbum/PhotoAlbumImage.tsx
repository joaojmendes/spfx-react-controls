import * as React from 'react';
import { Image, mergeClasses } from '@fluentui/react-components';
import type {
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
} from './PhotoAlbum.types';

export interface PhotoAlbumImageProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  context: PhotoAlbumPhotoContext<TPhoto>;
  imageProps: React.ImgHTMLAttributes<HTMLImageElement> & { src: string };
  renderImage?: PhotoAlbumRenderers<TPhoto>['image'];
  className?: string;
}

export function PhotoAlbumImage<TPhoto extends PhotoAlbumPhoto>({
  context,
  imageProps,
  renderImage,
  className,
}: PhotoAlbumImageProps<TPhoto>): React.ReactElement {
  const props = {
    ...imageProps,
    className: mergeClasses(className, imageProps.className),
  };
  if (renderImage) {
    return <>{renderImage(props, context)}</>;
  }
  const { children: ignoredChildren, ...fluentImageProps } = props;
  void ignoredChildren;
  return <Image {...fluentImageProps} />;
}
