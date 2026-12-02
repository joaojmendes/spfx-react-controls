import type React from 'react';
import type { Document as ReactPdfDocument } from 'react-pdf';
import type {
  DocumentProps as ReactPdfDocumentProps,
  OutlineProps as ReactPdfOutlineProps,
  PageProps as ReactPdfPageProps,
  ThumbnailProps as ReactPdfThumbnailProps,
} from 'react-pdf';

export type PdfDocumentProxy = Parameters<
  NonNullable<ReactPdfDocumentProps['onLoadSuccess']>
>[0];

export type PdfDocumentProps = ReactPdfDocumentProps & {
  style?: React.CSSProperties;
};

export type PdfPageProps = ReactPdfPageProps & {
  style?: React.CSSProperties;
};

export type PdfOutlineProps = ReactPdfOutlineProps & {
  style?: React.CSSProperties;
};

export type PdfThumbnailProps = ReactPdfThumbnailProps & {
  style?: React.CSSProperties;
};

export type PdfDocumentRef = React.ElementRef<typeof ReactPdfDocument>;

export interface PdfViewerHandle {
  goToPage: (pageNumber: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  rotate: () => void;
}

export type PdfSidebarMode = 'none' | 'thumbnails' | 'outline';

export interface PdfViewerToolbarProps {
  className?: string;
  currentPage: number;
  numPages: number;
  scale: number;
  showThumbnails: boolean;
  showOutline: boolean;
  sidebarMode: PdfSidebarMode;
  onPageChange: (pageNumber: number) => void;
  onZoomChange: (scale: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onRotate: () => void;
  onToggleThumbnails: () => void;
  onToggleOutline: () => void;
  toolbarContent?: React.ReactNode;
}

export interface PdfViewerSidebarProps {
  pdf: PdfDocumentProxy;
  mode: Exclude<PdfSidebarMode, 'none'>;
  pages: number[];
  currentPage: number;
  thumbnailWidth: number;
  onPageChange: (pageNumber: number) => void;
  onItemClick?: NonNullable<PdfDocumentProps['onItemClick']>;
}

export interface PdfViewerPageListProps {
  pages: number[];
  pdf: PdfDocumentProxy;
  pageWidth?: number;
  pageHeight?: number;
  renderTextLayer: boolean;
  renderAnnotationLayer: boolean;
  renderForms: boolean;
}

export interface PdfViewerDocumentContentProps extends PdfViewerPageListProps {
  sidebarMode: PdfSidebarMode;
  currentPage: number;
  thumbnailWidth: number;
  onPageChange: (pageNumber: number) => void;
  onItemClick?: NonNullable<PdfDocumentProps['onItemClick']>;
}

export interface IUsePdfViewerOptions {
  initialPage: number;
  scale: number;
  minScale: number;
  maxScale: number;
  scaleStep: number;
  rotation: number;
  showThumbnails: boolean;
  showOutline: boolean;
  onPageChange?: (pageNumber: number) => void;
  onScaleChange?: (scale: number) => void;
  onLoadSuccess?: PdfViewerProps['onLoadSuccess'];
  onLoadProgress?: PdfViewerProps['onLoadProgress'];
  onItemClick?: PdfViewerProps['onItemClick'];
}

export interface PdfViewerProps
  extends Omit<
    PdfDocumentProps,
    | 'children'
    | 'className'
    | 'style'
    | 'loading'
    | 'error'
    | 'noData'
    | 'scale'
    | 'rotate'
    | 'onLoadSuccess'
    | 'onLoadProgress'
    | 'onItemClick'
  > {
  className?: string;
  style?: React.CSSProperties;
  loading?: PdfDocumentProps['loading'];
  error?: PdfDocumentProps['error'];
  noData?: PdfDocumentProps['noData'];
  onLoadSuccess?: PdfDocumentProps['onLoadSuccess'];
  onLoadProgress?: PdfDocumentProps['onLoadProgress'];
  onItemClick?: PdfDocumentProps['onItemClick'];
  scale?: number;
  rotate?: number | null;
  initialPage?: number;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  pageWidth?: number;
  pageHeight?: number;
  thumbnailWidth?: number;
  showToolbar?: boolean;
  showThumbnails?: boolean;
  showOutline?: boolean;
  renderTextLayer?: boolean;
  renderAnnotationLayer?: boolean;
  renderForms?: boolean;
  toolbarContent?: React.ReactNode;
  onPageChange?: (pageNumber: number) => void;
  onScaleChange?: (scale: number) => void;
}
