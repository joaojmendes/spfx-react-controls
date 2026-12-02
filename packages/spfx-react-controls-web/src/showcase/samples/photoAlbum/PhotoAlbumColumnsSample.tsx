import React from 'react';
import { PhotoAlbum } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumColumnsSample = (): React.ReactElement => (
  <PhotoAlbum
    photos={PHOTO_ALBUM_PHOTOS.slice(0, 12)}
    layout="columns"
    lightbox
    defaultContainerWidth={1200}
    columns={(containerWidth) => (containerWidth >= 1000 ? 4 : containerWidth >= 600 ? 3 : 2)}
    spacing={12}
    padding={2}
    showThumbnails
    showZoom
    showSlideshow
    showFullscreen
  />
);
