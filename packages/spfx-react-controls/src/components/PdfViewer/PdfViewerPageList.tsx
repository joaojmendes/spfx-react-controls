"use client";

import * as React from "react";
import { Stack } from "../Stack";
import { PdfPage } from "./PdfPage";
import { usePdfViewerStyles } from "./usePdfViewerStyles";
import type { PdfViewerPageListProps } from "./PdfViewer.types";

export const PdfViewerPageList: React.FC<PdfViewerPageListProps> = ({
  pages,
  pdf,
  pageWidth,
  pageHeight,
  renderTextLayer,
  renderAnnotationLayer,
  renderForms,
}) => {
  const styles = usePdfViewerStyles();

  return (
    <Stack direction="vertical" className={styles.pageViewport}>
      {pages.map((pageNumber) => (
        <Stack
          key={pageNumber}
          direction="vertical"
          className={styles.pageFrame}
        >
          <PdfPage
            pdf={pdf}
            pageNumber={pageNumber}
            width={pageWidth}
            height={pageHeight}
            renderTextLayer={renderTextLayer}
            renderAnnotationLayer={renderAnnotationLayer}
            renderForms={renderForms}
          />
        </Stack>
      ))}
    </Stack>
  );
};

PdfViewerPageList.displayName = "PdfViewerPageList";
