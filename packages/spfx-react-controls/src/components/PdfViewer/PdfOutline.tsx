'use client';

import * as React from 'react';
import clsx from 'clsx';
import { Outline as ReactPdfOutline } from 'react-pdf';
import { usePdfViewerStyles } from './usePdfViewerStyles';
import { styleClass } from './pdfViewerHelpers';
import type { PdfOutlineProps } from './PdfViewer.types';

export const PdfOutline: React.FC<PdfOutlineProps> = ({ className, style, ...props }) => {
  const styles = usePdfViewerStyles();

  return <ReactPdfOutline {...props} className={clsx(styles.outline, className, styleClass(style))} />;
};

PdfOutline.displayName = 'PdfOutline';
