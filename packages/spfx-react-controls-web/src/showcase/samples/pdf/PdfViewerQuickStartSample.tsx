import type React from 'react';
import { css } from '@emotion/css';
import { MessageBar, MessageBarBody, tokens } from '@fluentui/react-components';
import { PdfViewer, pdfjs, Stack } from '@spteck/spfx-react-controls';
import { useResponsivePdfPageWidth } from './useResponsivePdfPageWidth';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const sampleUrl = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';

const sampleClass = css({
  maxWidth: '100%',
  '& .react-pdf__Page': {
    backgroundColor: tokens.colorNeutralBackground1,
  },
});

export const PdfViewerQuickStartSample = (): React.ReactElement => {
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(288);

  return (
    <Stack ref={containerRef} direction="vertical" gap="s" width="100%" className={sampleClass}>
      <PdfViewer
        file={sampleUrl}
        pageWidth={pageWidth}
        showToolbar
        showThumbnails
        showOutline
        renderTextLayer
        renderAnnotationLayer
      />
      <MessageBar intent="info">
        <MessageBarBody>Quick start: one component provides document loading, toolbar, pages, thumbnails, and outline navigation.</MessageBarBody>
      </MessageBar>
    </Stack>
  );
};
