import {
  computeColumnsPhotoAlbumLayout,
  computeMasonryPhotoAlbumLayout,
  computeRowsPhotoAlbumLayout,
} from './photoAlbumLayouts';
import {
  resolvePhotoAlbumColumns,
  resolvePhotoAlbumPadding,
  resolvePhotoAlbumSpacing,
  resolvePhotoAlbumTargetRowHeight,
  unwrapPhotoAlbumResponsive,
} from './photoAlbumUtils';
import type {
  PhotoAlbumLayoutModel,
  PhotoAlbumPhoto,
  PhotoAlbumProps,
  PhotoAlbumRowConstraints,
} from './PhotoAlbum.types';

export interface BuiltPhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  model?: PhotoAlbumLayoutModel<TPhoto>;
  maxWidth?: number;
}

function resolveConstraints<TPhoto extends PhotoAlbumPhoto>(
  props: PhotoAlbumProps<TPhoto>,
  containerWidth: number,
): PhotoAlbumRowConstraints {
  return unwrapPhotoAlbumResponsive(props.rowConstraints, containerWidth) ?? {};
}

export function buildPhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto>(
  props: PhotoAlbumProps<TPhoto>,
  containerWidth: number | undefined,
): BuiltPhotoAlbumLayout<TPhoto> {
  if (containerWidth === undefined || containerWidth <= 0) {
    return {};
  }

  const layout = props.layout ?? 'rows';
  const spacing = resolvePhotoAlbumSpacing(props.spacing, containerWidth);
  const padding = resolvePhotoAlbumPadding(props.padding, containerWidth);

  if (layout === 'rows') {
    const constraints = resolveConstraints(props, containerWidth);
    const targetRowHeight = resolvePhotoAlbumTargetRowHeight(
      props.targetRowHeight,
      containerWidth,
    );
    const model = computeRowsPhotoAlbumLayout(
      props.photos,
      spacing,
      padding,
      containerWidth,
      targetRowHeight,
      constraints,
    );
    const maxWidth = constraints.singleRowMaxHeight
      ? Math.floor(
          props.photos.reduce(
            (width, photo) =>
              width +
              (photo.width / Math.max(photo.height, 1)) * constraints.singleRowMaxHeight! +
              2 * padding,
            spacing * Math.max(props.photos.length - 1, 0),
          ),
        )
      : undefined;
    return { model, maxWidth: maxWidth && maxWidth > 0 ? maxWidth : undefined };
  }

  const columns = resolvePhotoAlbumColumns(props.columns, containerWidth);
  return {
    model:
      layout === 'columns'
        ? computeColumnsPhotoAlbumLayout(
            props.photos,
            spacing,
            padding,
            containerWidth,
            columns,
          )
        : computeMasonryPhotoAlbumLayout(
            props.photos,
            spacing,
            padding,
            containerWidth,
            columns,
          ),
  };
}
