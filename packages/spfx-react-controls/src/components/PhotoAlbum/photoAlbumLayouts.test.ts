import { describe, expect, it } from 'vitest';
import {
  computeColumnsPhotoAlbumLayout,
  computeMasonryPhotoAlbumLayout,
  computeRowsPhotoAlbumLayout,
} from './photoAlbumLayouts';
import {
  buildPhotoAlbumImageAttributes,
  getPhotoAlbumRatio,
  resolvePhotoAlbumColumns,
  resolvePhotoAlbumPadding,
  resolvePhotoAlbumSpacing,
  resolvePhotoAlbumTargetRowHeight,
} from './photoAlbumUtils';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';

const photos: readonly PhotoAlbumPhoto[] = [
  { key: 'one', src: '/one.jpg', width: 1600, height: 900 },
  { key: 'two', src: '/two.jpg', width: 900, height: 1200 },
  { key: 'three', src: '/three.jpg', width: 1200, height: 800 },
  { key: 'four', src: '/four.jpg', width: 800, height: 1200 },
  { key: 'five', src: '/five.jpg', width: 1400, height: 900 },
  { key: 'six', src: '/six.jpg', width: 1000, height: 1000 },
];

const flattenIndexes = (
  model: ReturnType<typeof computeRowsPhotoAlbumLayout<PhotoAlbumPhoto>>,
): number[] => model?.tracks.flatMap((track) => track.photos.map((photo) => photo.index)) ?? [];

describe('PhotoAlbum layout engines', () => {
  it('builds deterministic justified rows containing every photo once', () => {
    const first = computeRowsPhotoAlbumLayout(photos, 12, 2, 1200, 240);
    const second = computeRowsPhotoAlbumLayout(photos, 12, 2, 1200, 240);

    expect(first).toEqual(second);
    expect(first?.layout).toBe('rows');
    expect(flattenIndexes(first)).toEqual([0, 1, 2, 3, 4, 5]);
    first?.tracks.forEach((track) => {
      expect(track.photos.every(({ width, height }) => width > 0 && height > 0)).toBe(true);
    });
  });

  it('honors minimum and maximum photos per row', () => {
    const model = computeRowsPhotoAlbumLayout(photos, 8, 0, 1200, 200, {
      minPhotos: 2,
      maxPhotos: 3,
    });
    expect(model?.tracks.every((track) => track.photos.length >= 2 && track.photos.length <= 3)).toBe(true);
  });

  it('balances sequential photos into columns', () => {
    const model = computeColumnsPhotoAlbumLayout(photos, 10, 0, 1000, 3);
    expect(model?.layout).toBe('columns');
    expect(flattenIndexes(model)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(model?.tracks).toHaveLength(3);
    expect(model?.tracks.every((track) => track.photos.every((photo) => photo.width > 0))).toBe(true);
    const heights = model?.tracks.map((track) =>
      track.photos.reduce((height, photo) => height + photo.height, 0) +
      Math.max(track.photos.length - 1, 0) * 10,
    ) ?? [];
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(0.01);
  });

  it('places masonry photos into the current shortest column', () => {
    const model = computeMasonryPhotoAlbumLayout(photos, 10, 0, 1000, 3);
    expect(model?.layout).toBe('masonry');
    expect(model?.tracks).toHaveLength(3);
    expect(
      model?.tracks
        .flatMap((track) => track.photos.map((photo) => photo.index))
        .sort((first, second) => first - second),
    ).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('falls back safely for impossible image dimensions and narrow containers', () => {
    expect(getPhotoAlbumRatio({ width: 0, height: 0 })).toBe(1);
    const model = computeMasonryPhotoAlbumLayout(photos, 100, 50, 120, 5);
    expect(model?.tracks).toHaveLength(1);
  });
});

describe('PhotoAlbum responsive and image helpers', () => {
  it.each([
    [1300, 20, 5],
    [900, 15, 4],
    [450, 10, 3],
    [200, 5, 2],
  ])('resolves defaults at %ipx', (width, spacing, columns) => {
    expect(resolvePhotoAlbumSpacing(undefined, width)).toBe(spacing);
    expect(resolvePhotoAlbumPadding(undefined, width)).toBe(0);
    expect(resolvePhotoAlbumColumns(undefined, width)).toBe(columns);
    expect(resolvePhotoAlbumTargetRowHeight(undefined, width)).toBeGreaterThan(0);
  });

  it('resolves callback values and enforces minimums', () => {
    expect(resolvePhotoAlbumSpacing((width) => width / 100, 800)).toBe(8);
    expect(resolvePhotoAlbumColumns(() => 0, 800)).toBe(1);
    expect(resolvePhotoAlbumPadding(() => -4, 800)).toBe(0);
  });

  it('builds sorted srcSet and responsive sizes attributes', () => {
    const photo: PhotoAlbumPhoto = {
      src: '/large.jpg',
      width: 1600,
      height: 900,
      srcSet: [
        { src: '/medium.jpg', width: 800, height: 450 },
        { src: '/small.jpg', width: 400, height: 225 },
      ],
    };
    const attributes = buildPhotoAlbumImageAttributes(
      photo,
      { size: '100vw', sizes: [{ viewport: '(max-width: 600px)', size: '100vw' }] },
      { photo, index: 0, width: 500, height: 281.25 },
      1000,
      2,
      10,
      0,
    );
    expect(attributes.srcSet).toBe('/small.jpg 400w, /medium.jpg 800w, /large.jpg 1600w');
    expect(attributes.sizes).toContain('(max-width: 600px)');
    expect(attributes.sizes).toContain('calc');
  });
});
