"use client";

import * as React from "react";
import { Stack } from "../Stack";
import { PdfViewerPageList } from "./PdfViewerPageList";
import { PdfViewerSidebar } from "./PdfViewerSidebar";
import { usePdfViewerStyles } from "./usePdfViewerStyles";
import type { PdfViewerDocumentContentProps } from "./PdfViewer.types";

export const PdfViewerDocumentContent: React.FC<
  PdfViewerDocumentContentProps
> = ({
  pdf,
  pages,
  sidebarMode,
  currentPage,
  thumbnailWidth,
  pageWidth,
  pageHeight,
  renderTextLayer,
  renderAnnotationLayer,
  renderForms,
  onPageChange,
  onItemClick,
}) => {
  const styles = usePdfViewerStyles();

  return (
    <Stack
      direction="horizontal"
      className={styles.content}
      width="100%"
      height="100%"
    >
      {sidebarMode !== "none" && (
        <PdfViewerSidebar
          pdf={pdf}
          mode={sidebarMode}
          pages={pages}
          currentPage={currentPage}
          thumbnailWidth={thumbnailWidth}
          onPageChange={onPageChange}
          onItemClick={onItemClick}
        />
      )}
      <PdfViewerPageList
        pages={pages}
        pdf={pdf}
        pageWidth={pageWidth}
        pageHeight={pageHeight}
        renderTextLayer={renderTextLayer}
        renderAnnotationLayer={renderAnnotationLayer}
        renderForms={renderForms}
      />
    </Stack>
  );
};

PdfViewerDocumentContent.displayName = "PdfViewerDocumentContent";
