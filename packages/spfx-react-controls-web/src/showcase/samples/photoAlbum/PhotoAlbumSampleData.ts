import type { PhotoAlbumPhoto } from '@spteck/spfx-react-controls/photo-album';

const BREAKPOINTS = [1080, 640, 384, 256, 128, 96, 64, 48] as const;

const sourcePhotos = [
  ['image01.0822d131', 2400, 1734, 'jpg', 'Hiking boots'],
  ['image02.7561b5a4', 2400, 3600, 'jpg', 'Purple flowers near a mountain'],
  ['image03.334d8e07', 2400, 1600, 'jpg', 'A person pointing at a map'],
  ['image04.635260bf', 2400, 1601, 'jpg', 'Hikers walking toward a mountain'],
  ['image05.9962a853', 2400, 3600, 'jpg', 'A coffee mug on a wooden table'],
  ['image06.607b0ab6', 2400, 1349, 'jpg', 'Trees viewed from below at night'],
  ['image07.7a68edb7', 2400, 1350, 'jpg', 'Pine forest near a mountain at sunset'],
  ['image08.2c9f5784', 2400, 1600, 'jpg', 'Three hikers near tall trees'],
  ['image09.6a8477e9', 2400, 3443, 'jpg', 'A person sitting near a bonfire'],
  ['image10.5536924a', 2400, 1600, 'jpg', 'Green moss on rocks in a river'],
  ['image11.fddf96d5', 2400, 1543, 'jpg', 'Mountain landscape'],
  ['image12.761f839b', 2400, 3600, 'jpg', 'A pathway between green trees'],
  ['image13.5f09a6e5', 2400, 1600, 'jpg', 'A backpacker standing in a field at sunset'],
  ['image14.0341af8e', 2400, 3200, 'jpg', 'Pine trees under white clouds'],
  ['image15.6a693017', 2400, 3600, 'jpg', 'A hiker sitting near a cliff'],
  ['image16.38feb9dc', 2400, 1800, 'jpg', 'A mountain with a waterfall'],
  ['image17.5010dd5c', 2400, 1322, 'jpg', 'Blue mountain range'],
  ['image18.f533ed48', 2400, 356, 'jpg', 'Trees on a mountain under a blue sky'],
  ['image19.7afeb6fd', 2400, 1800, 'jpg', 'A red flower in a green field'],
  ['image20.027297a5', 2400, 1600, 'jpg', 'A sign asking visitors to protect nature'],
  ['image21.3b170653', 2400, 3200, 'jpg', 'A creek in Yosemite National Park'],
] as const;

function imageUrl(
  path: string,
  width: number,
  height: number,
  requestedWidth: number,
  extension: string,
): string {
  return `https://images.react-photo-album.com/hiking/${path}.${width}x${height}.${requestedWidth}w.${extension}`;
}

export const PHOTO_ALBUM_PHOTOS: readonly PhotoAlbumPhoto[] = sourcePhotos.map(
  ([path, width, height, extension, alt], index) => ({
    key: `hiking-${index + 1}`,
    src: imageUrl(path, width, height, width, extension),
    width,
    height,
    alt,
    title: alt,
    srcSet: BREAKPOINTS.map((breakpoint) => ({
      src: imageUrl(path, width, height, breakpoint, extension),
      width: breakpoint,
      height: Math.round((height / width) * breakpoint),
    })),
  }),
);
