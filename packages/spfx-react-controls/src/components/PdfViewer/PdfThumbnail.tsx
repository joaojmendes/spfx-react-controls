'use client';

import * as React from 'react';
import clsx from 'clsx';
import { Thumbnail as ReactPdfThumbnail } from 'react-pdf';
import { usePdfViewerStyles } from './usePdfViewerStyles';
import { styleClass } from './pdfViewerHelpers';
import type { PdfThumbnailProps } from './PdfViewer.types';

export const PdfThumbnail: React.FC<PdfThumbnailProps> = ({ className, style, ...props }) => {
  const styles = usePdfViewerStyles();

  return <ReactPdfThumbnail {...props} className={clsx(styles.thumbnail, className, styleClass(style))} />;
};

PdfThumbnail.displayName = 'PdfThumbnail';
