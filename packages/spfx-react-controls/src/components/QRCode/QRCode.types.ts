import type * as React from 'react';
import type {
  BackgroundSettings,
  CrossOrigin,
  DataModulesSettings,
  DataModulesStyle,
  DownloadFileFormat,
  DownloadOptions,
  ErrorCorrectionLevel,
  FinderPatternInnerSettings,
  FinderPatternInnerStyle,
  FinderPatternOuterSettings,
  FinderPatternOuterStyle,
  GradientSettings,
  GradientSettingsStop,
  GradientSettingsType,
  ImageSettings,
  ReactQRCodeProps,
  ReactQRCodeRef,
} from './engine/types/lib';

export type QRCodeErrorCorrectionLevel = ErrorCorrectionLevel;
export type QRCodeBackgroundSettings = BackgroundSettings;
export type QRCodeGradientType = GradientSettingsType;
export type QRCodeGradientStop = GradientSettingsStop;
export type QRCodeGradientSettings = GradientSettings;
export type QRCodeDataModulesStyle = DataModulesStyle;
export type QRCodeDataModulesSettings = DataModulesSettings;
export type QRCodeFinderPatternOuterStyle = FinderPatternOuterStyle;
export type QRCodeFinderPatternOuterSettings = FinderPatternOuterSettings;
export type QRCodeFinderPatternInnerStyle = FinderPatternInnerStyle;
export type QRCodeFinderPatternInnerSettings = FinderPatternInnerSettings;
export type QRCodeImageCrossOrigin = CrossOrigin;
export type QRCodeImageSettings = ImageSettings;
export type QRCodeDownloadFormat = DownloadFileFormat;
export type QRCodeDownloadOptions = DownloadOptions;
export type QRCodeHandle = ReactQRCodeRef;

export interface QRCodeActionContext {
  value: string;
  copy: () => Promise<void>;
  download: (format: QRCodeDownloadFormat) => void;
}

export type QRCodeErrorContent =
  | React.ReactNode
  | ((error: Error) => React.ReactNode);

export interface QRCodeProps extends Omit<ReactQRCodeProps, 'ref'> {
  /** Class applied to the Fluent UI wrapper rather than the SVG element. */
  className?: string;
  /** Style applied to the Fluent UI wrapper rather than the SVG element. */
  style?: React.CSSProperties;
  /** Makes the SVG shrink with its container while retaining `size` as its maximum. */
  responsive?: boolean;
  /** Accessible name for the generated SVG. Overrides `svgProps['aria-label']`. */
  ariaLabel?: string;
  /** Shows the optional Fluent UI copy and download actions. */
  showActions?: boolean;
  /** Shows the copy action when actions are enabled. */
  showCopyAction?: boolean;
  /** Download formats offered by the Fluent UI action menu. */
  downloadFormats?: readonly QRCodeDownloadFormat[];
  /** File name used by the Fluent UI download action. */
  downloadFileName?: string;
  /** Raster/SVG output size used by the Fluent UI download action. */
  downloadSize?: number;
  /** Called after the encoded value has been copied. */
  onCopy?: (value: string) => void;
  /** Called after a download command has been requested. */
  onDownload?: (format: QRCodeDownloadFormat) => void;
  /** Composition slot rendered after the default actions. */
  renderActions?: (context: QRCodeActionContext) => React.ReactNode;
  /** Fluent error content or a render callback for invalid/oversized values. */
  errorContent?: QRCodeErrorContent;
}

export interface QRCodeActionsProps {
  context: QRCodeActionContext;
  formats: readonly QRCodeDownloadFormat[];
  showCopyAction: boolean;
  renderActions?: QRCodeProps['renderActions'];
}
