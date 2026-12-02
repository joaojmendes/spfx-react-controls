import React from 'react';
import { PhotoAlbum } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumMasonrySample = (): React.ReactElement => (
  <PhotoAlbum
    photos={PHOTO_ALBUM_PHOTOS.slice(0, 15)}
    layout="masonry"
    lightbox
    defaultContainerWidth={1200}
    columns={(containerWidth) => (containerWidth >= 1000 ? 5 : containerWidth >= 600 ? 3 : 2)}
    spacing={(containerWidth) => (containerWidth < 600 ? 6 : 12)}
    showThumbnails
    showZoom
    showSlideshow
    showFullscreen
  />
);
