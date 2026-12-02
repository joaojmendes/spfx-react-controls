/**
 * Focused PhotoAlbum entry point.
 *
 * Importing this subpath avoids initializing unrelated controls while remaining
 * for use in SPFx applications.
 */
export * from './components/PhotoAlbum';
export type {
  PhotoAlbumLayout as LayoutType,
  PhotoAlbumPhoto as Photo,
} from './components/PhotoAlbum/PhotoAlbum.types';
