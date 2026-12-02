import * as React from 'react';
import { css } from '@emotion/css';
import { mergeClasses } from '@fluentui/react-components';
import { Stack } from '../stack';
import { buildPhotoAlbumLayout } from './buildPhotoAlbumLayout';
import { PhotoAlbumContent } from './PhotoAlbumContent';
import { PHOTO_ALBUM_DEFAULT_SSR_BREAKPOINTS } from './photoAlbumConstants';
import { usePhotoAlbumStyles } from './usePhotoAlbumStyles';
import type { PhotoAlbumPhoto, PhotoAlbumSSRProps } from './PhotoAlbum.types';

function createSSRVariantClass(
  breakpoints: readonly number[],
  index: number,
): string {
  const minimum = index === 0 ? undefined : breakpoints[index];
  const maximum = index === breakpoints.length - 1 ? undefined : breakpoints[index + 1] - 0.02;
  const query = [
    minimum !== undefined ? `(min-width: ${minimum}px)` : undefined,
    maximum !== undefined ? `(max-width: ${maximum}px)` : undefined,
  ]
    .filter(Boolean)
    .join(' and ');
  return css({
    display: 'none !important',
    width: '100%',
    [`@container ${query}`]: {
      display: 'flex !important',
    },
  });
}

export function PhotoAlbumSSR<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>({
  breakpoints: configuredBreakpoints,
  ssrBreakpoints,
  className,
  style,
  id,
  ...props
}: PhotoAlbumSSRProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const breakpoints = [...(configuredBreakpoints ?? ssrBreakpoints ?? PHOTO_ALBUM_DEFAULT_SSR_BREAKPOINTS)]
    .filter((breakpoint) => breakpoint > 0)
    .sort((first, second) => first - second);
  const widths = breakpoints.length ? breakpoints : [...PHOTO_ALBUM_DEFAULT_SSR_BREAKPOINTS];

  return (
    <Stack
      id={id}
      className={mergeClasses(styles.ssrRoot, className)}
      style={style}
      data-photo-album-ssr="true"
    >
      {widths.map((width, index) => {
        const { model, maxWidth } = buildPhotoAlbumLayout(props, width);
        return (
          <Stack
            key={width}
            className={createSSRVariantClass(widths, index)}
            data-photo-album-ssr-width={width}
          >
            <PhotoAlbumContent
              {...props}
              model={model}
              style={{ maxWidth }}
            />
          </Stack>
        );
      })}
    </Stack>
  );
}

export function ServerPhotoAlbum<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>(
  props: PhotoAlbumSSRProps<TPhoto>,
): React.ReactElement {
  return <PhotoAlbumSSR {...props} />;
}
