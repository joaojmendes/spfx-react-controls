import React from 'react';
import {
  Dropdown,
  Field,
  Option,
  Slider,
} from '@fluentui/react-components';
import {
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import { PhotoAlbum, type PhotoAlbumLayout } from '@spteck/spfx-react-controls/photo-album';
import { PHOTO_ALBUM_PHOTOS } from './PhotoAlbumSampleData';

const LAYOUTS: readonly PhotoAlbumLayout[] = ['rows', 'columns', 'masonry'];

export const PhotoAlbumPlaygroundSample = (): React.ReactElement => {
  const [layout, setLayout] = React.useState<PhotoAlbumLayout>('rows');
  const [count, setCount] = React.useState(PHOTO_ALBUM_PHOTOS.length);
  const [spacing, setSpacing] = React.useState(30);
  const [padding, setPadding] = React.useState(10);
  const [targetRowHeight, setTargetRowHeight] = React.useState(200);
  const [columns, setColumns] = React.useState(5);
  const [width, setWidth] = React.useState(100);

  return (
    <Stack direction="vertical" gap="l" width="100%">
      <Stack direction="horizontal" gap="l" wrap alignItems="end">
        <Field label="Layout">
          <Dropdown
            value={layout}
            selectedOptions={[layout]}
            onOptionSelect={(_event, data) => setLayout(data.optionValue as PhotoAlbumLayout)}
          >
            {LAYOUTS.map((option) => <Option key={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label={`Photos: ${count}`}>
          <Slider min={1} max={21} value={count} onChange={(_event, data) => setCount(data.value)} />
        </Field>
        <Field label={`Spacing: ${spacing}px`}>
          <Slider min={0} max={50} value={spacing} onChange={(_event, data) => setSpacing(data.value)} />
        </Field>
        <Field label={`Padding: ${padding}px`}>
          <Slider min={0} max={50} value={padding} onChange={(_event, data) => setPadding(data.value)} />
        </Field>
        <Field label={`Row height: ${targetRowHeight}px`}>
          <Slider min={50} max={500} step={5} value={targetRowHeight} disabled={layout !== 'rows'} onChange={(_event, data) => setTargetRowHeight(data.value)} />
        </Field>
        <Field label={`Columns: ${columns}`}>
          <Slider min={1} max={10} value={columns} disabled={layout === 'rows'} onChange={(_event, data) => setColumns(data.value)} />
        </Field>
        <Field label={`Width: ${width}%`}>
          <Slider min={10} max={100} step={5} value={width} onChange={(_event, data) => setWidth(data.value)} />
        </Field>
      </Stack>

      <TypographyControl fontSize="xs">
        Resize the preview or change any Fluent UI setting; the same PhotoAlbum instance recomputes its layout and keeps the lightbox available.
      </TypographyControl>
      <Stack width={`${width}%`} style={{ marginInline: 'auto' }}>
        <PhotoAlbum
          photos={PHOTO_ALBUM_PHOTOS.slice(0, count)}
          layout={layout}
          lightbox
          spacing={spacing}
          padding={padding}
          targetRowHeight={targetRowHeight}
          columns={columns}
          defaultContainerWidth={1200 * width / 100}
          showThumbnails
          showZoom
          showSlideshow
          showFullscreen
          render={{
            wrapper: ({ style, ...props }) => (
              <div
                {...props}
                style={{
                  ...style,
                  borderRadius: padding > 2 ? 4 : 0,
                  boxShadow: spacing + padding > 0
                    ? '0 3px 8px rgb(0 0 0 / 18%)'
                    : 'none',
                  transition: 'box-shadow 300ms ease',
                }}
              />
            ),
          }}
        />
      </Stack>
    </Stack>
  );
};
