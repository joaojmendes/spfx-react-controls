import * as React from 'react';
import { buildPhotoAlbumLayout } from './buildPhotoAlbumLayout';
import { usePhotoAlbumContainer } from './usePhotoAlbumContainer';
import type {
  PhotoAlbumLayoutModel,
  PhotoAlbumPhoto,
  PhotoAlbumProps,
} from './PhotoAlbum.types';

export interface UsePhotoAlbumLayoutResult<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  containerRef: (node: HTMLDivElement | null) => void;
  containerWidth?: number;
  model?: PhotoAlbumLayoutModel<TPhoto>;
  maxWidth?: number;
}

export function usePhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto>(
  props: PhotoAlbumProps<TPhoto>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>,
): UsePhotoAlbumLayoutResult<TPhoto> {
  const { containerRef, containerWidth } = usePhotoAlbumContainer(
    forwardedRef,
    props.breakpoints,
    props.defaultContainerWidth,
  );
  const built = React.useMemo(
    () => buildPhotoAlbumLayout(props, containerWidth),
    [props, containerWidth],
  );
  return { containerRef, containerWidth, ...built };
}
