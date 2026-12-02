import React from 'react';
import { PhotoAlbum } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumViewerSample = (): React.ReactElement => (
  <PhotoAlbum
    photos={PHOTO_ALBUM_PHOTOS.slice(0, 12)}
    layout="rows"
    lightbox
    defaultContainerWidth={1100}
    targetRowHeight={220}
    showThumbnails
    showZoom
    showSlideshow
    showFullscreen
    slideshowInterval={2500}
    minZoom={1}
    maxZoom={4}
    zoomStep={0.25}
  />
);
