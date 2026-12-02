import React from 'react';
import { MessageBar, MessageBarBody } from '@fluentui/react-components';
import {
  Stack,
} from '@spteck/spfx-react-controls';
import { PhotoAlbum, type PhotoAlbumPhoto } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumSortableSample = (): React.ReactElement => {
  const [photos, setPhotos] = React.useState<readonly PhotoAlbumPhoto[]>(
    PHOTO_ALBUM_PHOTOS.slice(0, 10),
  );

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <MessageBar intent="info">
        <MessageBarBody>
          Drag with a mouse or touch, or focus a photo and use the keyboard to reorder it.
        </MessageBarBody>
      </MessageBar>
      <PhotoAlbum
        photos={photos}
        onPhotosChange={setPhotos}
        getPhotoId={(photo) => photo.key ?? photo.src}
        layout="rows"
        sortable
        lightbox
        showThumbnails
        showZoom
        showSlideshow
        showFullscreen
        defaultContainerWidth={1100}
        targetRowHeight={210}
      />
    </Stack>
  );
};
