import * as React from 'react';
import { Image, mergeClasses } from '@fluentui/react-components';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';
import type { PhotoAlbumImageProps } from './IPhotoAlbumImageProps';

export type { PhotoAlbumImageProps } from './IPhotoAlbumImageProps';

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
