# PdfViewer

A Fluent UI 9 PDF viewer built on [react-pdf](https://github.com/wojtekmaj/react-pdf) and PDF.js. It
renders every page of a document with a toolbar for page navigation, zoom, and rotation, and a sidebar
with page thumbnails or the document outline. Lower-level primitives (`PdfDocument`, `PdfPage`,
`PdfOutline`, `PdfThumbnail`) are exported for custom layouts.

## Features

- Loads a PDF from a URL, a `File` or `Blob`, or binary data (`{ data: Uint8Array }`), using any
  react-pdf `Document` source.
- Toolbar: previous/next page, page number input, zoom out/in, zoom presets (50%–200%), reset zoom,
  rotate 90°, sidebar toggles, and custom `toolbarContent`.
- Sidebar with clickable thumbnails or the document outline; outline links scroll to their page.
- Selectable text layer and clickable annotation (link) layer; optional form fields.
- Load progress bar, plus default loading, error, and no-file states that you can replace.
- Imperative handle to go to a page, zoom, and rotate from code.
- Re-exports `pdfjs`, `PasswordResponses`, and the react-pdf context hooks.

## Usage

Configure the PDF.js worker once, before the first PDF is rendered (see [Requirements](#requirements)):

```tsx
import * as React from 'react';
import { PdfViewer, pdfjs } from '@spteck/spfx-react-controls';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export const PolicyViewer: React.FC = () => (
  <PdfViewer
    file="https://contoso.sharepoint.com/sites/hr/Policies/Travel%20Policy.pdf"
    pageWidth={720}
    showThumbnails
    showOutline
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/pdf-viewer`.

All pages are rendered in a scrollable list. Set `pageWidth` (or `pageHeight`) to size pages to your
container; otherwise PDF.js uses the page size at `scale`.

### Controlling the viewer from code

```tsx
import { Button } from '@fluentui/react-components';
import type { PdfViewerHandle } from '@spteck/spfx-react-controls';

const viewerRef = React.useRef<PdfViewerHandle>(null);

<>
  <Button onClick={() => viewerRef.current?.goToPage(5)}>Go to page 5</Button>
  <PdfViewer
    ref={viewerRef}
    file="https://contoso.sharepoint.com/sites/hr/Policies/Travel%20Policy.pdf"
    minScale={0.75}
    maxScale={2}
    showThumbnails={false}
    onPageChange={(page) => console.log('Page', page)}
    onScaleChange={(scale) => console.log('Zoom', Math.round(scale * 100))}
  />
</>;
```

### Binary data

```tsx
const [file, setFile] = React.useState<{ data: Uint8Array }>();

React.useEffect(() => {
  fetch('https://contoso.sharepoint.com/sites/legal/Contracts/NDA.pdf')
    .then((response) => response.arrayBuffer())
    .then((buffer) => setFile({ data: new Uint8Array(buffer) }));
}, []);

<PdfViewer file={file} showOutline={false} />;
```

Keep `file` and `options` objects stable (state or `useMemo`); a new object reloads the document.

### Custom layout with primitives

```tsx
import { PdfDocument, PdfOutline, PdfPage, PdfThumbnail, Stack } from '@spteck/spfx-react-controls';

<PdfDocument file="https://contoso.sharepoint.com/sites/hr/Policies/Travel%20Policy.pdf">
  {({ pdf }) => (
    <Stack direction="horizontal" gap="m">
      <Stack direction="vertical" gap="s" width="12rem">
        <PdfOutline pdf={pdf} />
        <PdfThumbnail pdf={pdf} pageNumber={1} width={140} />
      </Stack>
      <PdfPage pdf={pdf} pageNumber={1} width={640} />
    </Stack>
  )}
</PdfDocument>;
```

## Requirements

- **PDF.js worker.** The control does not load a worker from any URL by itself. Until you set
  `pdfjs.GlobalWorkerOptions.workerSrc`, react-pdf uses the relative URL `pdf.worker.mjs`, which the
  browser resolves against the current page and which does not exist on a SharePoint page. Point
  `workerSrc` at a worker file whose version matches the bundled PDF.js API (`pdfjs.version`,
  `pdfjs-dist` 5.4.296); PDF.js rejects a worker with a different version. Options:
  - Bundle it: `new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()`, when your
    bundler supports `new URL(..., import.meta.url)` assets (the showcase uses this).
  - Host `pdfjs-dist/build/pdf.worker.min.mjs` yourself and set `workerSrc` to its absolute URL.
  - Use a public CDN, for example
    `` `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs` ``. This sends a request
    to a third-party host from every page that shows a PDF.
- **Document requests.** PDF.js downloads `file` URLs from the browser. Cross-origin URLs must allow
  CORS. SharePoint files on the same tenant host are requested with the user's session.

## Props

### `PdfViewer`

`PdfViewer` accepts every react-pdf `Document` prop except `children`, and forwards a `PdfViewerHandle`
ref. Common `Document` props are `file`, `options`, `onLoadError`, `onPassword`, `onSourceError`,
`externalLinkTarget`, `externalLinkRel`, and `renderMode`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `file` | react-pdf `File` | — | PDF source: URL string, `File`, `Blob`, `ArrayBuffer`, or `{ url }` / `{ data }` object. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Styles applied to the root element (string and number values only). |
| `scale` | `number` | `1` | Initial zoom, and the value restored by **Reset zoom**. |
| `rotate` | `number \| null` | `0` | Initial rotation in degrees. |
| `initialPage` | `number` | `1` | Current page number in the toolbar after the document loads. The viewer does not scroll to it. |
| `minScale` | `number` | `0.5` | Minimum zoom. |
| `maxScale` | `number` | `3` | Maximum zoom. |
| `scaleStep` | `number` | `0.25` | Zoom change for the zoom in and zoom out buttons. |
| `pageWidth` | `number` | — | Page width in pixels. |
| `pageHeight` | `number` | — | Page height in pixels. |
| `thumbnailWidth` | `number` | `140` | Thumbnail width in pixels. |
| `showToolbar` | `boolean` | `true` | Shows the toolbar. |
| `showThumbnails` | `boolean` | `true` | Offers the thumbnails sidebar; it is open initially. |
| `showOutline` | `boolean` | `true` | Offers the outline sidebar; it is open initially when thumbnails are off. |
| `renderTextLayer` | `boolean` | `true` | Renders the selectable text layer. |
| `renderAnnotationLayer` | `boolean` | `true` | Renders links and other annotations. |
| `renderForms` | `boolean` | `false` | Renders interactive form fields. |
| `toolbarContent` | `React.ReactNode` | — | Extra content at the end of the toolbar. |
| `loading` | `React.ReactNode \| (() => React.ReactNode)` | spinner | Shown while the document loads. |
| `error` | `React.ReactNode \| (() => React.ReactNode)` | error message | Shown when the document fails to load. |
| `noData` | `React.ReactNode \| (() => React.ReactNode)` | info message | Shown when `file` is not set. |
| `onLoadSuccess` | `(pdf: PdfDocumentProxy) => void` | — | Called when the document has loaded. |
| `onLoadProgress` | `(args: { loaded: number; total: number }) => void` | — | Called while the document downloads. |
| `onItemClick` | `(args: { dest?, pageIndex: number; pageNumber: number }) => void` | — | Called when an outline item, thumbnail, or internal link is clicked, after the viewer scrolls to the page. |
| `onPageChange` | `(pageNumber: number) => void` | — | Called when the current page changes from the toolbar, sidebar, links, or `goToPage`. |
| `onScaleChange` | `(scale: number) => void` | — | Called with the clamped zoom when it changes. |

`scale`, `rotate`, and `initialPage` are read when the viewer mounts; change them at runtime with the
handle or the toolbar.

### Primitives

| Component | Props | Description |
| --- | --- | --- |
| `PdfDocument` | `PdfDocumentProps` (react-pdf `DocumentProps` plus `style`) | Loads a document and provides it to its children. Adds the localized loading, error, and no-file states. Forwards the react-pdf `Document` ref. |
| `PdfPage` | `PdfPageProps` (react-pdf `PageProps` plus `style`) | Renders one page. Adds the localized states. |
| `PdfOutline` | `PdfOutlineProps` (react-pdf `OutlineProps` plus `style`) | Renders the document outline. |
| `PdfThumbnail` | `PdfThumbnailProps` (react-pdf `ThumbnailProps` plus `style`) | Renders a page thumbnail. |

The building blocks used by `PdfViewer` are also exported: `PdfViewerToolbar` (`PdfViewerToolbarProps`),
`PdfViewerSidebar` (`PdfViewerSidebarProps`), `PdfViewerPageList` (`PdfViewerPageListProps`),
`PdfViewerDocumentContent` (`PdfViewerDocumentContentProps`), the `usePdfViewer` state hook
(`IUsePdfViewerOptions` / `IUsePdfViewerResult`), and `usePdfViewerStyles`.

## Types

### `PdfViewerHandle`

| Method | Description |
| --- | --- |
| `goToPage(pageNumber)` | Scrolls to a page (clamped to the page count) and calls `onPageChange`. |
| `zoomIn()` | Increases the zoom by `scaleStep`. |
| `zoomOut()` | Decreases the zoom by `scaleStep`. |
| `resetZoom()` | Restores the `scale` prop. |
| `rotate()` | Rotates all pages 90° clockwise. |

### Re-exports from react-pdf

`pdfjs`, `PasswordResponses`, `useDocumentContext`, `useOutlineContext`, `usePageContext`, and the
types `ReactPdfDocumentProps`, `ReactPdfPageProps`, `ReactPdfOutlineProps`, and `ReactPdfThumbnailProps`.
