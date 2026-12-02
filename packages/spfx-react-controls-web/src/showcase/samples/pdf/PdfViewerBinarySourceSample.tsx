import { useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { MessageBar, MessageBarBody, Spinner } from '@fluentui/react-components';
import { PdfViewer, pdfjs, Stack } from '@spteck/spfx-react-controls';
import { useResponsivePdfPageWidth } from './useResponsivePdfPageWidth';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const sampleUrl = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';
const sampleOptions = { httpHeaders: {}, withCredentials: false, verbosity: 0 };

export const PdfViewerBinarySourceSample = (): React.ReactElement => {
  const [data, setData] = useState<Uint8Array>();
  const [error, setError] = useState<string>();
  const [containerRef, pageWidth] = useResponsivePdfPageWidth(32);

  useEffect(() => {
    const controller = new AbortController();

    fetch(sampleUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to download the sample PDF.');
        }
        return response.arrayBuffer();
      })
      .then((buffer) => setData(new Uint8Array(buffer)))
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : 'Unable to load the PDF bytes.');
        }
      });

    return () => controller.abort();
  }, []);

  const file = useMemo(() => (data ? { data } : undefined), [data]);

  if (error) {
    return (
      <MessageBar intent="error">
        <MessageBarBody>{error}</MessageBarBody>
      </MessageBar>
    );
  }

  if (!data) {
    return <Spinner label="Downloading PDF bytes" />;
  }

  return (
    <Stack ref={containerRef} direction="vertical" width="100%">
      <PdfViewer
        file={file}
        options={sampleOptions}
        pageWidth={pageWidth}
        showThumbnails={false}
        showOutline={false}
      />
    </Stack>
  );
};
