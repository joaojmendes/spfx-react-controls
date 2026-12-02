import React from 'react';
import { css } from '@emotion/css';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { Stack } from '@spteck/spfx-react-controls';
import { pdfViewerProps } from '../data/componentProps';
import { PdfViewerBinarySourceSample } from '../samples/pdf/PdfViewerBinarySourceSample';
import { PdfViewerCallbacksSample } from '../samples/pdf/PdfViewerCallbacksSample';
import { PdfViewerControlsSample } from '../samples/pdf/PdfViewerControlsSample';
import { PdfViewerCustomStatesSample } from '../samples/pdf/PdfViewerCustomStatesSample';
import { PdfViewerPageConfigurationSample } from '../samples/pdf/PdfViewerPageConfigurationSample';
import { PdfViewerPrimitiveSample } from '../samples/pdf/PdfViewerPrimitiveSample';
import { PdfViewerQuickStartSample } from '../samples/pdf/PdfViewerQuickStartSample';
import quickStartCode from '../samples/pdf/PdfViewerQuickStartSample.tsx.raw';
import primitiveCode from '../samples/pdf/PdfViewerPrimitiveSample.tsx.raw';
import pageConfigurationCode from '../samples/pdf/PdfViewerPageConfigurationSample.tsx.raw';
import callbacksCode from '../samples/pdf/PdfViewerCallbacksSample.tsx.raw';
import controlsCode from '../samples/pdf/PdfViewerControlsSample.tsx.raw';
import binarySourceCode from '../samples/pdf/PdfViewerBinarySourceSample.tsx.raw';
import customStatesCode from '../samples/pdf/PdfViewerCustomStatesSample.tsx.raw';

const previewClass = css({
  width: '100%',
  minWidth: 0,
});

export const PdfViewerShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="PdfViewer"
      description="Fluent UI 9 PDF rendering built on PDF.js with composite and primitive APIs."
    />

    <ShowcaseSection
      title="Quick start — PdfViewer"
      description="The composite viewer includes the Fluent toolbar, page navigation, zoom, rotation, thumbnails, outline navigation, text layer, and annotation layer."
      properties={pdfViewerProps}
      code={quickStartCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerQuickStartSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Controlled viewer and imperative API"
      description="Configure initial page, scale bounds, scale step, rotation, custom toolbar content, and application commands through PdfViewerHandle."
      code={controlsCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerControlsSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Primitive composition"
      description="Use PdfDocument, PdfPage, PdfOutline, and PdfThumbnail independently when the application owns the surrounding layout."
      code={primitiveCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerPrimitiveSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Page rendering configuration"
      description="Page props remain compatible with react-pdf, including dimensions, scale, rotation, render mode, text and annotation layers, forms, device pixel ratio, and custom text rendering."
      code={pageConfigurationCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerPageConfigurationSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Document lifecycle callbacks"
      description="Observe source retrieval, loading progress, successful loading, load errors, and password callbacks."
      code={callbacksCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerCallbacksSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Binary source and PDF.js options"
      description="Load an ArrayBuffer as PDF data and pass PDF.js options such as request headers, credentials, and verbosity."
      code={binarySourceCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerBinarySourceSample />
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="Custom loading, empty, and error states"
      description="Replace the default Fluent states with application-specific MessageBar content."
      code={customStatesCode}
      previewStyle={{ width: '100%' }}
    >
      <Stack className={previewClass} direction="vertical">
        <PdfViewerCustomStatesSample />
      </Stack>
    </ShowcaseSection>
  </Stack>
);
