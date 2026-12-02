import React from 'react';
import {
  Field,
  Radio,
  RadioGroup,
  tokens,
} from '@fluentui/react-components';
import {
  Stack,
} from '@spteck/spfx-react-controls';
import { PhotoAlbum, type PhotoAlbumSelectionMode } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

const DEFAULT_SELECTED_PHOTO_IDS = [
  'hiking-5',
  'hiking-6',
  'hiking-8',
  'hiking-9',
] as const;

export const PhotoAlbumCustomizationSample = (): React.ReactElement => {
  const [selectionMode, setSelectionMode] = React.useState<PhotoAlbumSelectionMode>('multiple');
  const [selectedPhotoIds, setSelectedPhotoIds] = React.useState<readonly string[]>(
    DEFAULT_SELECTED_PHOTO_IDS,
  );

  const handleSelectionModeChange = (mode: PhotoAlbumSelectionMode): void => {
    setSelectionMode(mode);
    if (mode === 'single') {
      setSelectedPhotoIds((currentPhotoIds) => currentPhotoIds.slice(0, 1));
    }
  };

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <Field label="Selection behavior">
        <RadioGroup
          layout="horizontal"
          value={selectionMode}
          onChange={(_event, data) => (
            handleSelectionModeChange(data.value as PhotoAlbumSelectionMode)
          )}
        >
          <Radio value="single" label="Single selection" />
          <Radio value="multiple" label="Multiple selection" />
        </RadioGroup>
      </Field>

      <PhotoAlbum
        photos={PHOTO_ALBUM_PHOTOS}
        layout="rows"
        selectionMode={selectionMode}
        selectedPhotoIds={selectedPhotoIds}
        onSelectionChange={(photoIds) => setSelectedPhotoIds(photoIds)}
        defaultContainerWidth={1200}
        targetRowHeight={150}
        spacing={20}
        breakpoints={[220, 360, 480, 600, 900, 1200]}
        sizes={{
          size: '1168px',
          sizes: [{ viewport: '(max-width: 1200px)', size: 'calc(100vw - 32px)' }],
        }}
        componentsProps={{
          wrapper: { style: { borderRadius: tokens.borderRadiusNone } },
          image: ({ index }) => ({
            fetchPriority: index === 0 ? 'high' : 'auto',
            style: { borderRadius: tokens.borderRadiusNone },
          }),
        }}
      />
    </Stack>
  );
};
