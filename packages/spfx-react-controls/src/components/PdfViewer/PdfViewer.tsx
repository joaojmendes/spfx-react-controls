"use client";

import * as React from "react";
import clsx from "clsx";
import { ProgressBar } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { PdfDocument } from "./PdfDocument";
import { PdfViewerDocumentContent } from "./PdfViewerDocumentContent";
import { PdfViewerToolbar } from "./PdfViewerToolbar";
import { styleClass } from "./pdfViewerHelpers";
import { usePdfViewer } from "./usePdfViewer";
import { usePdfViewerStyles } from "./usePdfViewerStyles";
import type { PdfViewerHandle, PdfViewerProps } from "./PdfViewer.types";
import { usePdfViewerStrings } from "../../hooks/useLocalizationStrings";

export const PdfViewer = React.forwardRef<PdfViewerHandle, PdfViewerProps>(
  function PdfViewer(
    {
      className,
      style,
      file,
      loading,
      error,
      noData,
      scale: scaleProp = 1,
      rotate: rotateProp = 0,
      initialPage = 1,
      minScale = 0.5,
      maxScale = 3,
      scaleStep = 0.25,
      pageWidth,
      pageHeight,
      thumbnailWidth = 140,
      showToolbar = true,
      showThumbnails = true,
      showOutline = true,
      renderTextLayer = true,
      renderAnnotationLayer = true,
      renderForms = false,
      toolbarContent,
      onLoadSuccess,
      onLoadProgress,
      onItemClick,
      onPageChange,
      onScaleChange,
      ...documentProps
    },
    ref,
  ) {
    const styles = usePdfViewerStyles();
    const strings = usePdfViewerStrings();
    const viewer = usePdfViewer({
      initialPage,
      scale: scaleProp,
      minScale,
      maxScale,
      scaleStep,
      rotation: rotateProp ?? 0,
      showThumbnails,
      showOutline,
      onPageChange,
      onScaleChange,
      onLoadSuccess,
      onLoadProgress,
      onItemClick,
    });

    React.useImperativeHandle(
      ref,
      () => ({
        goToPage: viewer.scrollToPage,
        zoomIn: viewer.zoomIn,
        zoomOut: viewer.zoomOut,
        resetZoom: viewer.resetZoom,
        rotate: viewer.rotate,
      }),
      [
        viewer.resetZoom,
        viewer.rotate,
        viewer.scrollToPage,
        viewer.zoomIn,
        viewer.zoomOut,
      ],
    );

    const rootClassName = clsx(styles.root, className, styleClass(style));

    return (
      <Stack
        direction="vertical"
        className={rootClassName}
        role="region"
        aria-label={strings.viewer}
      >
        {showToolbar && (
          <PdfViewerToolbar
            className={styles.toolbar}
            currentPage={viewer.currentPage}
            numPages={viewer.numPages}
            scale={viewer.scale}
            showThumbnails={showThumbnails}
            showOutline={showOutline}
            sidebarMode={viewer.sidebarMode}
            onPageChange={viewer.scrollToPage}
            onZoomChange={viewer.updateScale}
            onZoomIn={viewer.zoomIn}
            onZoomOut={viewer.zoomOut}
            onResetZoom={viewer.resetZoom}
            onRotate={viewer.rotate}
            onToggleThumbnails={viewer.toggleThumbnails}
            onToggleOutline={viewer.toggleOutline}
            toolbarContent={toolbarContent}
          />
        )}

        {viewer.progress !== undefined && viewer.progress < 1 && (
          <ProgressBar className={styles.progress} value={viewer.progress} />
        )}

        <PdfDocument
          {...documentProps}
          ref={viewer.documentRef}
          file={file}
          className={styles.document}
          loading={loading}
          error={error}
          noData={noData}
          scale={viewer.scale}
          rotate={viewer.rotation}
          onLoadSuccess={viewer.handleLoadSuccess}
          onLoadProgress={viewer.handleLoadProgress}
          onItemClick={viewer.handleItemClick}
        >
          {({ pdf }) => (
            <PdfViewerDocumentContent
              pdf={pdf}
              pages={viewer.pages}
              sidebarMode={viewer.sidebarMode}
              currentPage={viewer.currentPage}
              thumbnailWidth={thumbnailWidth}
              pageWidth={pageWidth}
              pageHeight={pageHeight}
              renderTextLayer={renderTextLayer}
              renderAnnotationLayer={renderAnnotationLayer}
              renderForms={renderForms}
              onPageChange={viewer.scrollToPage}
              onItemClick={onItemClick}
            />
          )}
        </PdfDocument>
      </Stack>
    );
  },
);

PdfViewer.displayName = "PdfViewer";
