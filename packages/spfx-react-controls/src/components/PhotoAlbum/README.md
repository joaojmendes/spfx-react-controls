# PhotoAlbum

A responsive photo gallery that arranges photos in justified rows, columns, or a masonry grid, with an optional lightbox viewer, photo selection, drag-and-drop sorting, infinite scrolling, and a server-rendering variant.

## Features

- Three layouts: `rows` (justified rows), `columns`, and `masonry`, recalculated when the container is resized.
- Responsive spacing, padding, row height, and column count: pass a number or a function of the container width.
- Responsive images through each photo's `srcSet` and a computed `sizes` attribute.
- Lightbox with keyboard navigation (Left/Right arrows), zoom, slideshow, fullscreen, and thumbnails.
- Single or multiple selection with checkboxes or radio buttons on each photo.
- Drag-and-drop reordering with mouse, touch, or keyboard.
- Infinite scrolling inside a scroll area or against the page viewport.
- Server rendering that pre-renders a layout per breakpoint and shows the matching one with CSS container queries.
- Custom renderers and props for every element (container, track, wrapper, link, button, image, extras).

## Usage

```tsx
import { PhotoAlbum, type PhotoAlbumPhoto } from '@spteck/spfx-react-controls';

const photos: PhotoAlbumPhoto[] = [
  {
    key: 'lisbon-office',
    src: 'https://contoso.sharepoint.com/sites/events/SiteAssets/gallery/lisbon-office.jpg',
    width: 1600,
    height: 1067,
    alt: 'Contoso Lisbon office reception',
    title: 'Lisbon office opening',
  },
  {
    key: 'team-offsite',
    src: 'https://contoso.sharepoint.com/sites/events/SiteAssets/gallery/team-offsite.jpg',
    width: 1200,
    height: 1600,
    alt: 'Marketing team at the offsite',
    title: 'Marketing offsite',
  },
  {
    key: 'hackathon',
    src: 'https://contoso.sharepoint.com/sites/events/SiteAssets/gallery/hackathon.jpg',
    width: 1600,
    height: 900,
    alt: 'Hackathon teams presenting',
    title: 'Contoso hackathon',
  },
];

<PhotoAlbum photos={photos} layout="rows" targetRowHeight={220} spacing={8} lightbox />
```

Also available from the focused entry point `@spteck/spfx-react-controls/photo-album`. It also exports the type aliases `LayoutType` (`PhotoAlbumLayout`) and `Photo` (`PhotoAlbumPhoto`).

### Responsive columns and custom rendering

```tsx
<PhotoAlbum
  photos={photos}
  layout="masonry"
  columns={(containerWidth) => (containerWidth < 600 ? 2 : 4)}
  spacing={(containerWidth) => (containerWidth < 600 ? 4 : 12)}
  componentsProps={{ image: { style: { borderRadius: 8 } } }}
  render={{
    extras: (_props, { photo }) => <span style={{ color: '#fff', padding: 8 }}>{photo.title}</span>,
  }}
/>
```

### Controlled lightbox

```tsx
import * as React from 'react';
import { PhotoAlbum, type PhotoAlbumPhoto } from '@spteck/spfx-react-controls';

export const EventGallery: React.FC<{ photos: PhotoAlbumPhoto[] }> = ({ photos }) => {
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);

  return (
    <PhotoAlbum
      photos={photos}
      lightbox
      open={open}
      index={index}
      onOpenChange={setOpen}
      onIndexChange={setIndex}
      slideshowInterval={5000}
      showFullscreen={false}
    />
  );
};
```

### Selection

```tsx
import * as React from 'react';
import { PhotoAlbum, type PhotoAlbumPhoto } from '@spteck/spfx-react-controls';

export const PhotoPicker: React.FC<{ photos: PhotoAlbumPhoto[] }> = ({ photos }) => {
  const [selected, setSelected] = React.useState<readonly string[]>([]);

  return (
    <PhotoAlbum
      photos={photos}
      layout="columns"
      columns={4}
      selectionMode="multiple"
      selectedPhotoIds={selected}
      onSelectionChange={(ids, { selectedPhotos }) => {
        setSelected(ids);
        console.log(`${selectedPhotos.length} photos selected`);
      }}
    />
  );
};
```

Photo IDs come from `getPhotoId`, or from `photo.key` (falling back to `` `${src}::${index}` ``) when it is not set.

### Sortable

```tsx
import * as React from 'react';
import { PhotoAlbum, type PhotoAlbumPhoto } from '@spteck/spfx-react-controls';

export const SortableGallery: React.FC<{ initialPhotos: PhotoAlbumPhoto[] }> = ({ initialPhotos }) => {
  const [photos, setPhotos] = React.useState<readonly PhotoAlbumPhoto[]>(initialPhotos);

  return <PhotoAlbum photos={photos} layout="rows" sortable onPhotosChange={setPhotos} />;
};
```

Drag a photo with the mouse, press and hold on touch devices, or focus a photo and use Space and the arrow keys.

### Infinite scrolling

`useInfinitePhotoAlbum` manages the photo list, loading state, and errors for you.

```tsx
import * as React from 'react';
import {
  PhotoAlbum,
  useInfinitePhotoAlbum,
  type PhotoAlbumPhoto,
} from '@spteck/spfx-react-controls';

export const InfiniteGallery: React.FC<{ firstPage: PhotoAlbumPhoto[] }> = ({ firstPage }) => {
  const gallery = useInfinitePhotoAlbum({
    initialPhotos: firstPage,
    loadMore: async ({ offset, signal }) => {
      const response = await fetch(`https://photos.contoso.com/api/photos?offset=${offset}&top=20`, { signal });
      return (await response.json()) as PhotoAlbumPhoto[];
    },
  });

  return (
    <PhotoAlbum
      photos={gallery.photos}
      infinite
      hasMore={gallery.hasMore}
      loadMore={gallery.loadMore}
      loading={gallery.status === 'loading'}
      error={gallery.error}
      scrollAreaHeight="60vh"
      lightbox
    />
  );
};
```

In the default `container` mode the gallery scrolls inside its own area and requests more photos near the end of it; load enough photos initially to make the area scroll. With `infiniteScrollMode="viewport"` the page scrolls and more photos are requested when the end of the album becomes visible.

### Server rendering

Import the server entry point in server components. It renders one layout per breakpoint and uses CSS container queries to show the one that matches the container width, so no client-side measurement is needed.

```tsx
import { PhotoAlbumSSR } from '@spteck/spfx-react-controls/photo-album/server';

<PhotoAlbumSSR
  photos={photos}
  layout="rows"
  breakpoints={[320, 600, 900, 1200, 1600]}
  targetRowHeight={(containerWidth) => Math.max(140, containerWidth / 5)}
  spacing={10}
/>
```

`ServerPhotoAlbum` is the same component under another name. The server entry exports only these components and the PhotoAlbum types. On the client, `<PhotoAlbum ssr />` renders the same output. Lightbox, selection, sorting, and infinite scrolling are not available in server-rendered albums.

## Props

### `PhotoAlbum`

`PhotoAlbum` is generic over the photo type (`PhotoAlbum<TPhoto extends PhotoAlbumPhoto>`) and forwards its `ref` to the album container. `PhotoAlgum` is exported as an alias.

Only one interactive mode is active at a time, in this order: `ssr`, then `infinite` (with `hasMore` and `loadMore`), then `sortable` (with `onPhotosChange`), then selection (when `selectionMode`, `selectedPhotoIds`, `defaultSelectedPhotoIds`, or `onSelectionChange` is set).

#### Layout

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `photos` | `readonly TPhoto[]` | — | **Required.** Photos to display. See [`PhotoAlbumPhoto`](#photoalbumphoto). |
| `layout` | `'rows' \| 'columns' \| 'masonry'` | `'rows'` | `rows` builds justified rows; `columns` and `masonry` use a fixed number of columns (masonry places each photo in the shortest column). |
| `spacing` | `number \| ((containerWidth: number) => number)` | `20` / `15` / `10` / `5` | Gap between photos in pixels. The default depends on the container width (1200px or more, 600px, 300px, smaller). |
| `padding` | `number \| ((containerWidth: number) => number)` | `0` | Padding around each photo in pixels. |
| `targetRowHeight` | `number \| ((containerWidth: number) => number)` | Container width ÷ 5 / 4 / 3 / 2 | `rows` only. Target row height in pixels, using the same width steps as `spacing`. |
| `rowConstraints` | `PhotoAlbumRowConstraints \| ((containerWidth: number) => PhotoAlbumRowConstraints)` | — | `rows` only. `minPhotos` and `maxPhotos` per row, and `singleRowMaxHeight`, which limits the album width so that a single row of all photos is no taller than this value. |
| `columns` | `number \| ((containerWidth: number) => number)` | `5` / `4` / `3` / `2` | `columns` and `masonry` only. Number of columns, using the same width steps as `spacing`. |
| `breakpoints` | `readonly number[]` | — | Container widths at which the layout is recalculated. The measured width is rounded down to the nearest breakpoint. |
| `defaultContainerWidth` | `number` | — | Container width used before the container is measured. |
| `sizes` | `PhotoAlbumResponsiveSizes` | — | Base for the image `sizes` attribute: `{ size, sizes?: { viewport, size }[] }`, for example `{ size: '1168px', sizes: [{ viewport: '(max-width: 1200px)', size: 'calc(100vw - 32px)' }] }`. When omitted, `sizes` is computed as a percentage of the viewport width. |

#### Interaction and lightbox

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onClick` | `(context: PhotoAlbumClickContext<TPhoto>) => void` | — | Called when a photo is clicked, with `{ event, photo, index, width, height }`. Photos without `href` render as buttons when this or `lightbox` is set. |
| `lightbox` | `boolean` | `false` | Open a lightbox viewer when a photo is clicked. Link navigation for photos with `href` is prevented. |
| `open` | `boolean` | — | Controlled lightbox open state. |
| `index` | `number` | — | Controlled index of the photo shown in the lightbox. |
| `defaultIndex` | `number` | `0` | Initial lightbox index when `index` is not controlled. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the lightbox opens or closes. |
| `onIndexChange` | `(index: number) => void` | — | Called when the lightbox moves to another photo. Navigation wraps around at both ends. |
| `showThumbnails` | `boolean` | `true` | Show the thumbnail strip in the lightbox. |
| `showZoom` | `boolean` | `true` | Show the zoom buttons in the lightbox. |
| `showSlideshow` | `boolean` | `true` | Show the slideshow button in the lightbox. |
| `showFullscreen` | `boolean` | `true` | Show the fullscreen button in the lightbox. |
| `slideshowInterval` | `number` | `3000` | Milliseconds between slideshow photos (minimum 500). |
| `minZoom` | `number` | `1` | Minimum zoom level. |
| `maxZoom` | `number` | `4` | Maximum zoom level. |
| `zoomStep` | `number` | `0.25` | Zoom increment per step. |
| `lightboxClassName` | `string` | — | Additional CSS class for the lightbox dialog. |

#### Selection

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `selectionMode` | `'single' \| 'multiple'` | `'multiple'` | Selection mode. `multiple` shows checkboxes and `single` shows radio buttons. Selection turns on when `selectionMode`, `selectedPhotoIds`, `defaultSelectedPhotoIds`, or `onSelectionChange` is set. |
| `selectedPhotoIds` | `readonly string[]` | — | Controlled selected photo IDs. |
| `defaultSelectedPhotoIds` | `readonly string[]` | `[]` | Initially selected photo IDs when not controlled. |
| `onSelectionChange` | `(selectedPhotoIds: readonly string[], context: PhotoAlbumSelectionChangeContext<TPhoto>) => void` | — | Called when the selection changes. `context` includes `mode`, `photo`, `photoId`, `selected`, `selectedPhotoIds`, and `selectedPhotos`. |
| `selectionDisabled` | `boolean` | `false` | Disable the selection controls. |
| `selectionGroupName` | `string` | Generated | `name` of the radio group in `single` mode. |
| `getSelectionAriaLabel` | `(context: PhotoAlbumSelectionLabelContext<TPhoto>) => string` | "Select" / "Deselect" plus the photo label | Accessible label of each selection control. |
| `getPhotoId` | `(photo: TPhoto, index: number) => string` | `photo.key` or `` `${src}::${index}` `` | Stable photo ID used by selection and sorting. |

#### Sorting

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `sortable` | `boolean` | `false` | Enable drag-and-drop reordering. Requires `onPhotosChange`. |
| `onPhotosChange` | `(photos: readonly TPhoto[]) => void` | — | Called with the reordered photos after a drop. |
| `disabled` | `boolean` | `false` | Disable dragging. |
| `dragHandleLabel` | `string` | Localized "Reorder photo" | Prefix of each photo's accessible label while sorting. |

#### Infinite scrolling

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `infinite` | `boolean` | `false` | Enable infinite scrolling. Requires `hasMore` and `loadMore`. |
| `hasMore` | `boolean` | — | Whether more photos can be loaded. |
| `loadMore` | `() => Promise<void> \| void` | — | Called to request the next batch of photos. |
| `infiniteScrollMode` | `'container' \| 'viewport'` | `'container'` | `container` scrolls inside a fixed-height area; `viewport` uses the page scroll and an intersection observer (a "Load more photos" button appears if `IntersectionObserver` is not available). |
| `scrollAreaHeight` | `React.CSSProperties['height']` | `'min(70vh, 44rem)'` | Height of the scroll area in `container` mode. |
| `scrollAreaAriaLabel` | `string` | Localized "Infinite photo gallery" | Accessible name of the scroll area. |
| `loading` | `boolean` | `false` | Show the loading state and pause further requests. |
| `error` | `Error` | — | Show an error message with a retry button that calls `loadMore`, and pause further requests. |
| `loadingContent` | `React.ReactNode` | Spinner | Custom loading content. |
| `errorContent` | `React.ReactNode` | Error message bar | Custom error content. |
| `completeContent` | `React.ReactNode` | Localized "All photos are loaded." | Content shown when `hasMore` is `false`. |
| `retryLabel` | `string` | Localized "Retry" | Label of the retry button. |

`sortable`, `onPhotosChange`, `getPhotoId`, `disabled`, and `dragHandleLabel` also work in infinite mode.

#### Server rendering

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `ssr` | `boolean` | `false` | Render with `PhotoAlbumSSR` (see [Server rendering](#server-rendering)). |
| `ssrBreakpoints` | `readonly number[]` | `[320, 600, 900, 1200, 1600]` | Container widths to pre-render. Falls back to `breakpoints` when not set. |

#### Rendering and appearance

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `render` | `PhotoAlbumRenderers<TPhoto> \| ((containerWidth: number \| undefined) => PhotoAlbumRenderers<TPhoto>)` | — | Custom render functions for `container`, `track`, `wrapper`, `link`, `button`, `image`, `photo` (replaces the whole photo), and `extras` (overlay content on each photo). Each receives the default element props and, except `container`, a context with `photo`, `index`, `width`, and `height` (`track` receives `index`, `photos`, and `layout`). |
| `componentsProps` | `PhotoAlbumComponentProps<TPhoto> \| ((containerWidth: number \| undefined) => PhotoAlbumComponentProps<TPhoto>)` | — | Extra HTML props for `container`, `track`, `wrapper`, `link`, `button`, and `image`. Except `container`, each can be a function of the photo or track context. |
| `skeleton` | `React.ReactNode` | — | Content shown before the container width is known. |
| `emptyContent` | `React.ReactNode` | Localized "No photos to display." | Content shown when `photos` is empty. |
| `ariaLabel` | `string` | Localized "Photo album" | Accessible label of the album container (`role="group"`). |
| `id` | `string` | — | ID of the album container. |
| `className` | `string` | — | Additional CSS class for the album container. |
| `style` | `React.CSSProperties` | — | Inline styles for the album container. In infinite mode they are also applied to the scroll area. |

### `PhotoAlbumSSR` / `ServerPhotoAlbum`

Exported from `@spteck/spfx-react-controls/photo-album/server`. Accepts the `PhotoAlbum` props except `defaultContainerWidth`, `breakpoints`, `ssr`, and `ssrBreakpoints`, plus:

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `breakpoints` | `readonly number[]` | `[320, 600, 900, 1200, 1600]` | Container widths to pre-render. |
| `ssrBreakpoints` | `readonly number[]` | — | Deprecated. Use `breakpoints`. |

Only the layout, rendering, `onClick`, `ariaLabel`, `id`, `className`, and `style` props have an effect.

### `useInfinitePhotoAlbum`

```ts
useInfinitePhotoAlbum<TPhoto>(options: UseInfinitePhotoAlbumOptions<TPhoto>): UseInfinitePhotoAlbumResult<TPhoto>
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `loadMore` | `(context: { offset: number; photos: readonly TPhoto[]; signal: AbortSignal }) => Promise<readonly TPhoto[]>` | — | **Required.** Loads the next batch. `offset` is the number of photos already loaded; `signal` aborts when `reset` is called or the component unmounts. |
| `initialPhotos` | `readonly TPhoto[]` | `[]` | Photos shown before the first load. |
| `hasMore` | `(context: { photos: readonly TPhoto[]; lastBatch: readonly TPhoto[] }) => boolean` | Last batch was not empty | Decides whether more photos can be loaded. |

The result contains `photos`, `status` (`'idle' | 'loading' | 'error' | 'complete'`), `error`, `hasMore`, `loadMore()`, and `reset()`.

## Types

### `PhotoAlbumPhoto`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | **Required.** Image URL. |
| `width` | `number` | — | **Required.** Intrinsic image width in pixels, used for the layout. |
| `height` | `number` | — | **Required.** Intrinsic image height in pixels, used for the layout. |
| `key` | `string` | — | Stable key, also the default photo ID for selection and sorting. |
| `alt` | `string` | `''` | Image alternative text. |
| `title` | `string` | — | Image title, also shown in the lightbox header. |
| `href` | `string` | — | Renders the photo as a link to this URL. |
| `label` | `string` | — | Accessible label of the photo link or button (falls back to `alt`, then `title`). |
| `srcSet` | `readonly { src: string; width: number; height: number }[]` | — | Alternative image sizes used to build the `srcset` attribute. |

## Other exports

The building blocks used by `PhotoAlbum` are also exported for custom galleries: `PhotoAlbumContent`, `PhotoAlbumPhotoItem`, `PhotoAlbumImage`, `PhotoAlbumSelectionIndicator`, the hooks `usePhotoAlbumLayout`, `usePhotoAlbumContainer`, and `usePhotoAlbumSelection`, the layout functions `computeRowsPhotoAlbumLayout`, `computeColumnsPhotoAlbumLayout`, and `computeMasonryPhotoAlbumLayout`, and helper functions from `photoAlbumUtils` and `photoAlbumSelectionUtils`.
