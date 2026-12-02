import type React from 'react';
import { css } from '@emotion/css';
import { MessageBar, MessageBarBody } from '@fluentui/react-components';
import {
  PdfDocument,
  PdfPage,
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
  '& .react-pdf__Page': {
    margin: '0 auto',
  },
});

export const PdfViewerPageConfigurationSample = (): React.ReactElement => {
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(32, 640);

  return (
  <Stack ref={containerRef} direction="vertical" gap="s" width="100%" className={sampleClass}>
    <MessageBar intent="info">
      <MessageBarBody>
        This sample uses the real Page props: width, scale, rotation, text layer, annotation layer, forms, device pixel ratio, and custom text rendering.
      </MessageBarBody>
    </MessageBar>
    <PdfDocument file={sampleUrl}>
      {({ pdf }) => (
        <PdfPage
          pdf={pdf}
          pageNumber={1}
          width={pageWidth}
          scale={1}
          rotate={0}
          devicePixelRatio={window.devicePixelRatio}
          renderMode="canvas"
          renderTextLayer
          renderAnnotationLayer
          renderForms={false}
          customTextRenderer={({ str }) => str.replaceAll('PDF', '<mark>PDF</mark>')}
        />
      )}
    </PdfDocument>
    <TypographyControl fontSize="xs">
      Set renderTextLayer or renderAnnotationLayer to false when the application only needs the canvas layer.
    </TypographyControl>
  </Stack>
  );
};
