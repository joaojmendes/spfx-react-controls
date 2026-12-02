import React from 'react';
import { PhotoAlbum } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumRowsSample = (): React.ReactElement => (
  <PhotoAlbum
    photos={PHOTO_ALBUM_PHOTOS.slice(0, 12)}
    layout="rows"
    lightbox
    defaultContainerWidth={1200}
    spacing={(containerWidth) => (containerWidth < 600 ? 6 : 12)}
    padding={2}
    targetRowHeight={(containerWidth) => (containerWidth < 600 ? 140 : 240)}
    rowConstraints={{ minPhotos: 1, maxPhotos: 4, singleRowMaxHeight: 320 }}
    sizes={{
      size: 'calc(100vw - 320px)',
      sizes: [{ viewport: '(max-width: 767px)', size: 'calc(100vw - 48px)' }],
    }}
    showThumbnails
    showZoom
    showSlideshow
    showFullscreen
  />
);
