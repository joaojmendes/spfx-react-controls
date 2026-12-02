import React from 'react';
import {
  Button,
  Dropdown,
  Field,
  MessageBar,
  MessageBarBody,
  Option,
} from '@fluentui/react-components';
import {
  type PhotoAlbumLayout,
  type PhotoAlbumPhoto,
  useInfinitePhotoAlbum,
} from '@spteck/spfx-react-controls/photo-album';
import { PhotoAlbum, Stack } from '@spteck/spfx-react-controls';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

const BATCH_SIZES = [5, 10, 15, 20] as const;
const MAX_BATCHES = [0, 10, 50, 100, 200] as const;
const FETCH_DELAYS = [0, 300, 500, 1000, 2000, 3000, 5000] as const;
const LAYOUTS: readonly PhotoAlbumLayout[] = ['rows', 'columns', 'masonry'];

interface InfiniteGalleryProps {
  layout: PhotoAlbumLayout;
  batchSize: number;
  maxBatches: number;
  fetchDelay: number;
}

function createBatch(offset: number, batchSize: number): readonly PhotoAlbumPhoto[] {
  return Array.from({ length: batchSize }, (_value, itemIndex) => {
    const absoluteIndex = offset + itemIndex;
    const photo = PHOTO_ALBUM_PHOTOS[absoluteIndex % PHOTO_ALBUM_PHOTOS.length];
    return {
      ...photo,
      key: `${photo.key ?? photo.src}-${absoluteIndex}`,
      title: `${photo.title ?? photo.alt ?? 'Photo'} ${absoluteIndex + 1}`,
    };
  });
}

const InfiniteGallery = ({
  layout,
  batchSize,
  maxBatches,
  fetchDelay,
}: InfiniteGalleryProps): React.ReactElement => {
  const gallery = useInfinitePhotoAlbum({
    initialPhotos: createBatch(0, batchSize),
    loadMore: async ({ offset, signal }) => {
      if (maxBatches > 0 && offset >= maxBatches * batchSize) {
        return [];
      }
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(resolve, fetchDelay);
        signal.addEventListener('abort', () => {
          window.clearTimeout(timer);
          reject(new DOMException('Cancelled', 'AbortError'));
        });
      });
      return createBatch(offset, batchSize);
    },
    hasMore: ({ photos }) => maxBatches === 0 || photos.length < maxBatches * batchSize,
  });

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <Button appearance="secondary" onClick={gallery.reset}>Reset gallery</Button>
      <PhotoAlbum
        photos={gallery.photos}
        infinite
        hasMore={gallery.hasMore}
        loadMore={gallery.loadMore}
        lightbox
        showThumbnails
        showZoom
        showSlideshow
        showFullscreen
        loading={gallery.status === 'loading'}
        error={gallery.error}
        layout={layout}
        columns={(containerWidth) => (containerWidth >= 900 ? 4 : containerWidth >= 560 ? 3 : 2)}
        targetRowHeight={200}
        spacing={20}
        defaultContainerWidth={1100}
        scrollAreaHeight="min(70vh, 44rem)"
        scrollAreaAriaLabel="Scrollable infinite photo gallery sample"
      />
    </Stack>
  );
};

export const PhotoAlbumInfiniteSample = (): React.ReactElement => {
  const [layout, setLayout] = React.useState<PhotoAlbumLayout>('rows');
  const [batchSize, setBatchSize] = React.useState<number>(20);
  const [maxBatches, setMaxBatches] = React.useState<number>(10);
  const [fetchDelay, setFetchDelay] = React.useState<number>(300);

  return (
    <Stack direction="vertical" gap="l" width="100%">
      <Stack direction="horizontal" gap="l" wrap alignItems="end">
        <Field label="Layout">
          <Dropdown
            value={layout}
            selectedOptions={[layout]}
            onOptionSelect={(_event, data) => setLayout(data.optionValue as PhotoAlbumLayout)}
          >
            {LAYOUTS.map((option) => <Option key={option} value={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Batch size">
          <Dropdown
            value={`${batchSize}`}
            selectedOptions={[`${batchSize}`]}
            onOptionSelect={(_event, data) => setBatchSize(Number(data.optionValue))}
          >
            {BATCH_SIZES.map((option) => <Option key={option} value={`${option}`} text={`${option}`}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Maximum batches">
          <Dropdown
            value={maxBatches === 0 ? 'Infinite' : `${maxBatches}`}
            selectedOptions={[`${maxBatches}`]}
            onOptionSelect={(_event, data) => setMaxBatches(Number(data.optionValue))}
          >
            {MAX_BATCHES.map((option) => (
              <Option key={option} value={`${option}`} text={option === 0 ? 'Infinite' : `${option}`}>{option === 0 ? 'Infinite' : option}</Option>
            ))}
          </Dropdown>
        </Field>
        <Field label="Fetch delay">
          <Dropdown
            value={`${fetchDelay} ms`}
            selectedOptions={[`${fetchDelay}`]}
            onOptionSelect={(_event, data) => setFetchDelay(Number(data.optionValue))}
          >
            {FETCH_DELAYS.map((option) => <Option key={option} value={`${option}`} text={`${option} ms`}>{option} ms</Option>)}
          </Dropdown>
        </Field>
      </Stack>

      <MessageBar intent="warning">
        <MessageBarBody>
          Infinite scroll is enabled for every layout. Scroll the gallery itself to 96% to load more photos.
        </MessageBarBody>
      </MessageBar>

      <InfiniteGallery
        key={`${layout}-${batchSize}-${maxBatches}-${fetchDelay}`}
        layout={layout}
        batchSize={batchSize}
        maxBatches={maxBatches}
        fetchDelay={fetchDelay}
      />
    </Stack>
  );
};
