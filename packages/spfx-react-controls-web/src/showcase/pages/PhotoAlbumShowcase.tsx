import React from 'react';
import { MessageBar, MessageBarBody } from '@fluentui/react-components';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { photoAlbumProps } from '../data/componentProps';
import { PhotoAlbumRowsSample } from '../samples/photoAlbum/PhotoAlbumRowsSample';
import { PhotoAlbumColumnsSample } from '../samples/photoAlbum/PhotoAlbumColumnsSample';
import { PhotoAlbumMasonrySample } from '../samples/photoAlbum/PhotoAlbumMasonrySample';
import { PhotoAlbumPlaygroundSample } from '../samples/photoAlbum/PhotoAlbumPlaygroundSample';
import { PhotoAlbumCustomizationSample } from '../samples/photoAlbum/PhotoAlbumCustomizationSample';
import { PhotoAlbumSortableSample } from '../samples/photoAlbum/PhotoAlbumSortableSample';
import { PhotoAlbumViewerSample } from '../samples/photoAlbum/PhotoAlbumViewerSample';
import { PhotoAlbumInfiniteSample } from '../samples/photoAlbum/PhotoAlbumInfiniteSample';
import { PhotoAlbumSSRSample } from '../samples/photoAlbum/PhotoAlbumSSRSample';
import rowsCode from '../samples/photoAlbum/PhotoAlbumRowsSample.tsx.raw';
import columnsCode from '../samples/photoAlbum/PhotoAlbumColumnsSample.tsx.raw';
import masonryCode from '../samples/photoAlbum/PhotoAlbumMasonrySample.tsx.raw';
import playgroundCode from '../samples/photoAlbum/PhotoAlbumPlaygroundSample.tsx.raw';
import customizationCode from '../samples/photoAlbum/PhotoAlbumCustomizationSample.tsx.raw';
import sortableCode from '../samples/photoAlbum/PhotoAlbumSortableSample.tsx.raw';
import lightboxCode from '../samples/photoAlbum/PhotoAlbumViewerSample.tsx.raw';
import infiniteCode from '../samples/photoAlbum/PhotoAlbumInfiniteSample.tsx.raw';
import ssrCode from '../samples/photoAlbum/PhotoAlbumSSRSample.tsx.raw';
import dataCode from '../samples/photoAlbum/PhotoAlbumSampleData.ts.raw';

export const PhotoAlbumShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="PhotoAlbum"
      description="Responsive photo layouts with Fluent UI 9 interactions and Emotion styling. Includes rows, columns, masonry, customization, sorting, lightbox, and infinite loading."
    />

    <ShowcaseSection
      title="Rows layout"
      description="Justified rows with responsive spacing, padding, target height, row constraints, srcSet, sizes configuration, and lightbox interactions."
      properties={photoAlbumProps}
      code={rowsCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumRowsSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Columns layout"
      description="Sequential photos balanced into a responsive number of columns with lightbox interactions."
      code={columnsCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumColumnsSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Masonry layout"
      description="Each photo is placed into the current shortest responsive column with lightbox interactions."
      code={masonryCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumMasonrySample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Fluent UI playground — every layout option"
      description="Switch layout and tune photo count, spacing, padding, row height, columns, preview width, and lightbox behavior with one PhotoAlbum instance."
      code={playgroundCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumPlaygroundSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Single and multiple photo selection"
      description="Choose single or multiple selection. Only the compact Fluent UI circular selector changes state; the photo remains visually unchanged."
      code={customizationCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumCustomizationSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Sortable gallery"
      description="Mouse, touch, and keyboard sorting is enabled through the same PhotoAlbum control and reports the reordered immutable photo array."
      code={sortableCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumSortableSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Fluent UI lightbox"
      description="Open any photo into a Fluent Dialog with previous/next navigation, thumbnails, zoom, slideshow, fullscreen, wheel, and keyboard controls."
      code={lightboxCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumViewerSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Infinite loading"
      description="Infinite loading stays inside a dedicated fixed-height, keyboard-scrollable area and loads at 96% of that container, with cancellation, retry, completion, reset states, and a Fluent brand scrollbar."
      code={infiniteCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumInfiniteSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Zero-layout-shift SSR"
      description="PhotoAlbumSSR emits deterministic layouts for each container breakpoint so the browser can choose the correct initial geometry before hydration."
      code={ssrCode}
      previewStyle={{ width: '100%' }}
    >
      <PhotoAlbumSSRSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Responsive photo data"
      description="This is the exact data module imported by every live preview, including dimensions, accessible labels, and responsive srcSet sources."
      code={dataCode}
    >
      <MessageBar intent="info">
        <MessageBarBody>The Code tab contains the real shared photo data used by all live samples.</MessageBarBody>
      </MessageBar>
    </ShowcaseSection>

  </Stack>
);
