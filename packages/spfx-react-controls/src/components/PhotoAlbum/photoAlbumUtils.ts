import type * as React from 'react';
import {
  PHOTO_ALBUM_DEFAULT_BREAKPOINTS,
  PHOTO_ALBUM_DEFAULT_COLUMNS,
  PHOTO_ALBUM_DEFAULT_PADDING,
  PHOTO_ALBUM_DEFAULT_SPACING,
} from './photoAlbumConstants';
import type {
  PhotoAlbumComponentProps,
  PhotoAlbumImageSource,
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
  PhotoAlbumResponsive,
  PhotoAlbumResponsiveSizes,
} from './PhotoAlbum.types';

export function photoAlbumRound(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function getPhotoAlbumRatio(photo: Pick<PhotoAlbumPhoto, 'width' | 'height'>): number {
  const ratio = photo.width / photo.height;
  return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
}

export function unwrapPhotoAlbumResponsive<
  Value,
  ContainerWidth extends number | undefined = number,
>(
  value: PhotoAlbumResponsive<Value, ContainerWidth> | undefined,
  containerWidth: ContainerWidth,
): Value | undefined {
  return typeof value === 'function'
    ? (value as (width: ContainerWidth) => Value)(containerWidth)
    : value;
}

function selectDefaultResponsiveValue<Value>(
  values: readonly Value[],
  containerWidth: number,
): Value {
  const index = PHOTO_ALBUM_DEFAULT_BREAKPOINTS.findIndex(
    (breakpoint) => breakpoint <= containerWidth,
  );
  return values[Math.max(index, 0)];
}

export function resolvePhotoAlbumNumber(
  value: PhotoAlbumResponsive<number> | undefined,
  containerWidth: number,
  defaults: readonly PhotoAlbumResponsive<number>[],
  minimum = 0,
): number {
  const resolved = unwrapPhotoAlbumResponsive(value, containerWidth);
  const fallback = selectDefaultResponsiveValue(defaults, containerWidth);
  const number = resolved ?? unwrapPhotoAlbumResponsive(fallback, containerWidth) ?? minimum;
  return Math.round(Math.max(number, minimum));
}

export function resolvePhotoAlbumSpacing(
  value: PhotoAlbumResponsive<number> | undefined,
  containerWidth: number,
): number {
  return resolvePhotoAlbumNumber(value, containerWidth, PHOTO_ALBUM_DEFAULT_SPACING);
}

export function resolvePhotoAlbumPadding(
  value: PhotoAlbumResponsive<number> | undefined,
  containerWidth: number,
): number {
  return resolvePhotoAlbumNumber(
    value,
    containerWidth,
    [
      PHOTO_ALBUM_DEFAULT_PADDING,
      PHOTO_ALBUM_DEFAULT_PADDING,
      PHOTO_ALBUM_DEFAULT_PADDING,
      PHOTO_ALBUM_DEFAULT_PADDING,
    ],
  );
}

export function resolvePhotoAlbumColumns(
  value: PhotoAlbumResponsive<number> | undefined,
  containerWidth: number,
): number {
  return resolvePhotoAlbumNumber(value, containerWidth, PHOTO_ALBUM_DEFAULT_COLUMNS, 1);
}

export function resolvePhotoAlbumTargetRowHeight(
  value: PhotoAlbumResponsive<number> | undefined,
  containerWidth: number,
): number {
  return resolvePhotoAlbumNumber(
    value,
    containerWidth,
    [
      (width) => width / 5,
      (width) => width / 4,
      (width) => width / 3,
      (width) => width / 2,
    ],
    1,
  );
}

export function resolvePhotoAlbumContextProps<Props, Context>(
  props: Props | ((context: Context) => Props | undefined) | undefined,
  context: Context,
): Props | undefined {
  return typeof props === 'function'
    ? (props as (value: Context) => Props | undefined)(context)
    : props;
}

export function resolvePhotoAlbumRenderers<TPhoto extends PhotoAlbumPhoto>(
  render: PhotoAlbumResponsive<PhotoAlbumRenderers<TPhoto>, number | undefined> | undefined,
  containerWidth: number | undefined,
): PhotoAlbumRenderers<TPhoto> {
  return unwrapPhotoAlbumResponsive(render, containerWidth) ?? {};
}

export function resolvePhotoAlbumComponentProps<TPhoto extends PhotoAlbumPhoto>(
  componentsProps:
    | PhotoAlbumResponsive<PhotoAlbumComponentProps<TPhoto>, number | undefined>
    | undefined,
  containerWidth: number | undefined,
): PhotoAlbumComponentProps<TPhoto> {
  return unwrapPhotoAlbumResponsive(componentsProps, containerWidth) ?? {};
}

function calculatePhotoSizes(
  base: string,
  photoWidth: number,
  containerWidth: number,
  photosCount: number,
  spacing: number,
  padding: number,
): string {
  const gaps = spacing * (photosCount - 1) + 2 * padding * photosCount;
  const normalizedBase = base.match(/^\s*calc\((.*)\)\s*$/)?.[1] ?? base;
  const divisor = photoAlbumRound((containerWidth - gaps) / photoWidth, 5);
  return `calc((${normalizedBase} - ${gaps}px) / ${Math.max(divisor, 1)})`;
}

export function buildPhotoAlbumImageAttributes(
  photo: PhotoAlbumPhoto,
  responsiveSizes: PhotoAlbumResponsiveSizes | undefined,
  context: PhotoAlbumPhotoContext,
  containerWidth: number,
  photosCount: number,
  spacing: number,
  padding: number,
): Pick<React.ImgHTMLAttributes<HTMLImageElement>, 'srcSet' | 'sizes'> {
  const images = photo.srcSet;
  let srcSet: string | undefined;

  if (images && images.length > 0) {
    const sources: PhotoAlbumImageSource[] = [...images];
    if (!sources.some(({ width }) => width === photo.width)) {
      sources.push({ src: photo.src, width: photo.width, height: photo.height });
    }
    srcSet = sources
      .sort((first, second) => first.width - second.width)
      .map((image) => `${image.src} ${image.width}w`)
      .join(', ');
  }

  const sizes = responsiveSizes?.size
    ? (responsiveSizes.sizes ?? [])
        .map(
          ({ viewport, size }) =>
            `${viewport} ${calculatePhotoSizes(
              size,
              context.width,
              containerWidth,
              photosCount,
              spacing,
              padding,
            )}`,
        )
        .concat(
          calculatePhotoSizes(
            responsiveSizes.size,
            context.width,
            containerWidth,
            photosCount,
            spacing,
            padding,
          ),
        )
        .join(', ')
    : `${Math.max(1, Math.ceil((context.width / Math.max(containerWidth, 1)) * 100))}vw`;

  return { srcSet, sizes };
}

export function getPhotoAlbumPhotoId<TPhoto extends PhotoAlbumPhoto>(
  photo: TPhoto,
  index: number,
): string {
  return photo.key ?? `${photo.src}::${index}`;
}

export function clampPhotoAlbumIndex(index: number, photoCount: number): number {
  if (photoCount <= 0) {
    return 0;
  }
  return ((index % photoCount) + photoCount) % photoCount;
}

export function mergePhotoAlbumStyles(
  base: React.CSSProperties | undefined,
  override: React.CSSProperties | undefined,
): React.CSSProperties {
  return { ...base, ...override };
}
