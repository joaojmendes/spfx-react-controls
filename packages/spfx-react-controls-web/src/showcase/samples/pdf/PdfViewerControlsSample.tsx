import { useRef, useState } from 'react';
import type React from 'react';
import { Badge, Button, MessageBar, MessageBarBody } from '@fluentui/react-components';
import { PdfViewer, pdfjs, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { PdfViewerHandle } from '@spteck/spfx-react-controls';
import { useResponsivePdfPageWidth } from './useResponsivePdfPageWidth';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const sampleUrl = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';

export const PdfViewerControlsSample = (): React.ReactElement => {
  const viewerRef = useRef<PdfViewerHandle>(null);
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(32);
  const [status, setStatus] = useState('Ready.');

  return (
    <Stack ref={containerRef} direction="vertical" gap="s" width="100%">
      <Stack direction="horizontal" gap="s" alignItems="center">
        <Button size="small" onClick={() => viewerRef.current?.goToPage(2)}>
          Go to page 2
        </Button>
        <Button size="small" onClick={() => viewerRef.current?.zoomIn()}>
          Zoom in from code
        </Button>
        <Button size="small" onClick={() => viewerRef.current?.resetZoom()}>
          Reset from code
        </Button>
        <TypographyControl fontSize="xs">{status}</TypographyControl>
      </Stack>
      <PdfViewer
        ref={viewerRef}
        file={sampleUrl}
        initialPage={1}
        scale={1}
        minScale={0.75}
        maxScale={2}
        scaleStep={0.25}
        rotate={0}
        pageWidth={pageWidth}
        showThumbnails={false}
        showOutline={false}
        toolbarContent={<Badge appearance="tint">Custom toolbar content</Badge>}
        onPageChange={(pageNumber) => setStatus('Current page: ' + pageNumber)}
        onScaleChange={(scale) => setStatus('Scale: ' + Math.round(scale * 100) + '%')}
      />
      <MessageBar intent="info">
        <MessageBarBody>
          The ref exposes goToPage, zoomIn, zoomOut, resetZoom, and rotate for application commands.
        </MessageBarBody>
      </MessageBar>
    </Stack>
  );
};
