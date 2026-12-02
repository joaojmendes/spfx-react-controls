'use client';

import * as React from 'react';
import clsx from 'clsx';
import {
  Document as ReactPdfDocument,
} from 'react-pdf';
import { usePdfViewerStyles } from './usePdfViewerStyles';
import { styleClass } from './pdfViewerHelpers';
import { getPdfViewerStates } from './PdfViewerStates';
import { usePdfViewerStrings } from '../../hooks/useLocalizationStrings';
import type {
  PdfDocumentProps,
  PdfDocumentRef,
} from './PdfViewer.types';

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

export const PdfDocument: React.ForwardRefExoticComponent<
  PdfDocumentProps & React.RefAttributes<PdfDocumentRef>
> = React.forwardRef<PdfDocumentRef, PdfDocumentProps>(function PdfDocument(
  { className, style, loading, error, noData, ...props },
  ref,
) {
  const styles = usePdfViewerStyles();
  const strings = usePdfViewerStrings();
  const defaultStates = getPdfViewerStates(strings);

  return (
    <ReactPdfDocument
      {...props}
      ref={ref}
      className={clsx(styles.document, className, styleClass(style))}
      loading={loading ?? defaultStates.loading}
      error={error ?? defaultStates.error}
      noData={noData ?? defaultStates.noData}
    />
  );
});

PdfDocument.displayName = 'PdfDocument';
