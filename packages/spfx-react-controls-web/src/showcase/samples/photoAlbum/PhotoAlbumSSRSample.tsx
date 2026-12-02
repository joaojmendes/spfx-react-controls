import React from 'react';
import { MessageBar, MessageBarBody } from '@fluentui/react-components';
import { Stack } from '@spteck/spfx-react-controls';
import { PhotoAlbum } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

export const PhotoAlbumSSRSample = (): React.ReactElement => (
  <Stack direction="vertical" gap="m" width="100%">
    <MessageBar intent="info">
      <MessageBarBody>
        Every breakpoint layout is rendered in the initial HTML; CSS container queries reveal the matching variant without a hydration shift.
      </MessageBarBody>
    </MessageBar>
    <PhotoAlbum
      photos={PHOTO_ALBUM_PHOTOS.slice(0, 10)}
      ssr
      layout="rows"
      breakpoints={[320, 600, 900, 1200, 1600]}
      targetRowHeight={(containerWidth) => Math.max(140, containerWidth / 5)}
      spacing={10}
    />
  </Stack>
);
