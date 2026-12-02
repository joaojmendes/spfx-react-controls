'use client';

import * as React from 'react';
import clsx from 'clsx';
import { injectGlobal } from '@emotion/css';
import { Page as ReactPdfPage } from 'react-pdf';
import annotationLayerStyles from 'react-pdf/dist/Page/AnnotationLayer.css?inline';
import textLayerStyles from 'react-pdf/dist/Page/TextLayer.css?inline';
import { styleClass } from './pdfViewerHelpers';
import { getPdfViewerStates } from './PdfViewerStates';
import { usePdfViewerStrings } from '../../hooks/useLocalizationStrings';
import type { PdfPageProps } from './PdfViewer.types';

injectGlobal(annotationLayerStyles, textLayerStyles);

export const PdfPage: React.FC<PdfPageProps> = ({ className, style, loading, error, noData, ...props }) => {
  const strings = usePdfViewerStrings();
  const defaultStates = getPdfViewerStates(strings);
  return (
    <ReactPdfPage
      {...props}
      className={clsx(className, styleClass(style))}
      loading={loading ?? defaultStates.loading}
      error={error ?? defaultStates.error}
      noData={noData ?? defaultStates.noData}
    />
  );
};

PdfPage.displayName = 'PdfPage';
