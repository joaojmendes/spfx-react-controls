import type React from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import {
  PdfDocument,
  PdfOutline,
  PdfPage,
  PdfThumbnail,
  pdfjs,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import { useResponsivePdfPageWidth } from './useResponsivePdfPageWidth';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const sampleUrl = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';

const sampleClass = css({
  minHeight: '36rem',
  '& .react-pdf__Page': {
    margin: '0 auto',
    boxShadow: tokens.shadow16,
  },
});

export const PdfViewerPrimitiveSample = (): React.ReactElement => {
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(280, 640);

  return (
    <Stack ref={containerRef} width="100%" className={sampleClass}>
      <PdfDocument file={sampleUrl}>
        {({ pdf }) => (
          <Stack direction="horizontal" gap="m" padding="m" height="100%" width="100%">
            <Stack direction="vertical" gap="s" width="12rem" overflow="auto">
              <TypographyControl fontWeight="semibold">Outline</TypographyControl>
              <PdfOutline pdf={pdf} />
              <TypographyControl fontWeight="semibold">Thumbnail</TypographyControl>
              <PdfThumbnail pdf={pdf} pageNumber={1} width={140} />
            </Stack>
            <Stack
              direction="vertical"
              alignItems="center"
              overflow="auto"
              padding="m"
              style={{ flex: 1, minWidth: 0 }}
            >
              <PdfPage
                pdf={pdf}
                pageNumber={1}
                width={pageWidth}
                renderTextLayer
                renderAnnotationLayer
              />
            </Stack>
          </Stack>
        )}
      </PdfDocument>
    </Stack>
  );
};
