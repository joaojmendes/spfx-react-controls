import { useState } from 'react';
import type React from 'react';
import { MessageBar, MessageBarBody, ProgressBar } from '@fluentui/react-components';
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
const sampleOptions = { verbosity: 0, withCredentials: false };

export const PdfViewerCallbacksSample = (): React.ReactElement => {
  const [status, setStatus] = useState('Waiting for the document source.');
  const [progress, setProgress] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(32, 640);

  return (
    <Stack ref={containerRef} direction="vertical" gap="s" width="100%">
      <TypographyControl>{status}</TypographyControl>
      <ProgressBar value={progress} max={1} />
      <PdfDocument
        file={sampleUrl}
        options={sampleOptions}
        onSourceSuccess={() => setStatus('Source retrieved.')}
        onSourceError={(error) => setStatus('Source error: ' + error.message)}
        onLoadProgress={({ loaded, total }) => {
          setProgress(total > 0 ? loaded / total : 0);
          setStatus('Loading document: ' + loaded + ' of ' + total + ' bytes.');
        }}
        onLoadSuccess={(pdf) => {
          setNumPages(pdf.numPages);
          setProgress(1);
          setStatus('Document loaded successfully.');
        }}
        onLoadError={(error) => setStatus('Document error: ' + error.message)}
        onPassword={(callback) => callback(null)}
      >
        {({ pdf }) => <PdfPage pdf={pdf} pageNumber={1} width={pageWidth} />}
      </PdfDocument>
      <MessageBar intent="success">
        <MessageBarBody>Loaded pages: {numPages || 'pending'}</MessageBarBody>
      </MessageBar>
    </Stack>
  );
};
