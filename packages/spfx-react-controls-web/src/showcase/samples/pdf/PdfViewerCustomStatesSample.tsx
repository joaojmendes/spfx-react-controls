import type React from 'react';
import { MessageBar, MessageBarBody } from '@fluentui/react-components';
import { PdfDocument, PdfPage, pdfjs, Stack } from '@spteck/spfx-react-controls';
import { useResponsivePdfPageWidth } from './useResponsivePdfPageWidth';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const sampleUrl = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';

export const PdfViewerCustomStatesSample = (): React.ReactElement => {
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(32, 640);

  return (
  <Stack ref={containerRef} direction="vertical" gap="m" width="100%">
    <PdfDocument
      noData={
        <MessageBar intent="info">
          <MessageBarBody>Select a PDF file to start rendering.</MessageBarBody>
        </MessageBar>
      }
    />
    <PdfDocument
      file={sampleUrl + '.missing'}
      error={
        <MessageBar intent="error">
          <MessageBarBody>The configured PDF source could not be loaded.</MessageBarBody>
        </MessageBar>
      }
    >
      {({ pdf }) => <PdfPage pdf={pdf} pageNumber={1} width={pageWidth} />}
    </PdfDocument>
  </Stack>
  );
};
