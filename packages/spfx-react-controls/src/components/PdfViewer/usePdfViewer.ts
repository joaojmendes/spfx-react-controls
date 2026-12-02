import * as React from 'react';
import { clamp, normalizeRotation } from './pdfViewerHelpers';
import type {
  IUsePdfViewerOptions,
  PdfDocumentProps,
  PdfDocumentRef,
  PdfDocumentProxy,
  PdfSidebarMode,
  PdfViewerProps,
} from './PdfViewer.types';

export interface IUsePdfViewerResult {
  documentRef: React.MutableRefObject<PdfDocumentRef | null>;
  numPages: number;
  currentPage: number;
  scale: number;
  rotation: number;
  progress?: number;
  sidebarMode: PdfSidebarMode;
  pages: number[];
  scrollToPage: (requestedPage: number) => void;
  updateScale: (nextScale: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  rotate: () => void;
  toggleThumbnails: () => void;
  toggleOutline: () => void;
  handleLoadSuccess: NonNullable<PdfViewerProps['onLoadSuccess']>;
  handleLoadProgress: NonNullable<PdfViewerProps['onLoadProgress']>;
  handleItemClick: NonNullable<PdfDocumentProps['onItemClick']>;
}

export const usePdfViewer = ({
  initialPage,
  scale: scaleProp,
  minScale,
  maxScale,
  scaleStep,
  rotation: rotationProp,
  showThumbnails,
  showOutline,
  onPageChange,
  onScaleChange,
  onLoadSuccess: onLoadSuccessProp,
  onLoadProgress: onLoadProgressProp,
  onItemClick: onItemClickProp,
}: IUsePdfViewerOptions): IUsePdfViewerResult => {
  const documentRef = React.useRef<PdfDocumentRef | null>(null);
  const [numPages, setNumPages] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(Math.max(initialPage, 1));
  const [scale, setScale] = React.useState(scaleProp);
  const [rotation, setRotation] = React.useState(normalizeRotation(rotationProp));
  const [progress, setProgress] = React.useState<number>();
  const [sidebarMode, setSidebarMode] = React.useState<PdfSidebarMode>(
    showThumbnails ? 'thumbnails' : showOutline ? 'outline' : 'none',
  );

  const scrollToPage = React.useCallback(
    (requestedPage: number): void => {
      const maximumPage = numPages || Number.MAX_SAFE_INTEGER;
      const safeRequestedPage = Number.isFinite(requestedPage) ? requestedPage : currentPage;
      const nextPage = clamp(Math.round(safeRequestedPage), 1, maximumPage);
      setCurrentPage(nextPage);
      onPageChange?.(nextPage);
      documentRef.current?.pages.current?.[nextPage - 1]?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    },
    [currentPage, numPages, onPageChange],
  );

  const updateScale = React.useCallback(
    (nextScale: number): void => {
      const safeScale = clamp(nextScale, minScale, maxScale);
      setScale(safeScale);
      onScaleChange?.(safeScale);
    },
    [maxScale, minScale, onScaleChange],
  );

  const zoomIn = React.useCallback((): void => updateScale(scale + scaleStep), [scale, scaleStep, updateScale]);
  const zoomOut = React.useCallback((): void => updateScale(scale - scaleStep), [scale, scaleStep, updateScale]);
  const resetZoom = React.useCallback((): void => updateScale(scaleProp), [scaleProp, updateScale]);
  const rotate = React.useCallback((): void => setRotation((value) => normalizeRotation(value + 90)), []);

  const toggleThumbnails = React.useCallback((): void => {
    setSidebarMode((value) => (value === 'thumbnails' ? 'none' : 'thumbnails'));
  }, []);

  const toggleOutline = React.useCallback((): void => {
    setSidebarMode((value) => (value === 'outline' ? 'none' : 'outline'));
  }, []);

  const handleLoadSuccess = React.useCallback<NonNullable<PdfViewerProps['onLoadSuccess']>>(
    (pdf: PdfDocumentProxy): void => {
      setNumPages(pdf.numPages);
      setCurrentPage(clamp(initialPage, 1, pdf.numPages));
      setProgress(1);
      onLoadSuccessProp?.(pdf);
    },
    [initialPage, onLoadSuccessProp],
  );

  const handleLoadProgress = React.useCallback<NonNullable<PdfViewerProps['onLoadProgress']>>(
    (event): void => {
      setProgress(event.total > 0 ? event.loaded / event.total : undefined);
      onLoadProgressProp?.(event);
    },
    [onLoadProgressProp],
  );

  const handleItemClick = React.useCallback<NonNullable<PdfDocumentProps['onItemClick']>>(
    (event): void => {
      scrollToPage(event.pageNumber);
      onItemClickProp?.(event);
    },
    [onItemClickProp, scrollToPage],
  );

  const pages = React.useMemo(
    () => Array.from({ length: numPages }, (_, index) => index + 1),
    [numPages],
  );

  return {
    documentRef,
    numPages,
    currentPage,
    scale,
    rotation,
    progress,
    sidebarMode,
    pages,
    scrollToPage,
    updateScale,
    zoomIn,
    zoomOut,
    resetZoom,
    rotate,
    toggleThumbnails,
    toggleOutline,
    handleLoadSuccess,
    handleLoadProgress,
    handleItemClick,
  };
};
