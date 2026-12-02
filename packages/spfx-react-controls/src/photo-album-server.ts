/**
 * PhotoAlbum server-rendering entry point.
 *
 * This intentionally exports only the deterministic SSR implementation and its
 * types, keeping browser-only interaction modules out of a server component.
 */
export { PhotoAlbumSSR, ServerPhotoAlbum } from './components/PhotoAlbum/PhotoAlbumSSR';
export type * from './components/PhotoAlbum/PhotoAlbum.types';
export type {
  PhotoAlbumLayout as LayoutType,
  PhotoAlbumPhoto as Photo,
} from './components/PhotoAlbum/PhotoAlbum.types';
