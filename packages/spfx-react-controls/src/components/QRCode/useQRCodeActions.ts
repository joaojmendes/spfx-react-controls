import * as React from 'react';
import type {
  QRCodeActionContext,
  QRCodeDownloadFormat,
  QRCodeHandle,
  QRCodeProps,
} from './QRCode.types';
import { copyQRCodeValue, getQRCodeTextValue } from './qrCodeHelpers';

export interface UseQRCodeActionsOptions {
  value: QRCodeProps['value'];
  qrCodeRef: React.RefObject<QRCodeHandle>;
  downloadFileName: string;
  downloadSize: number;
  onCopy?: QRCodeProps['onCopy'];
  onDownload?: QRCodeProps['onDownload'];
}

export const useQRCodeActions = ({
  value,
  qrCodeRef,
  downloadFileName,
  downloadSize,
  onCopy,
  onDownload,
}: UseQRCodeActionsOptions): QRCodeActionContext => {
  const textValue = getQRCodeTextValue(value);

  const copy = React.useCallback(async (): Promise<void> => {
    await copyQRCodeValue(textValue);
    onCopy?.(textValue);
  }, [onCopy, textValue]);

  const download = React.useCallback(
    (format: QRCodeDownloadFormat): void => {
      qrCodeRef.current?.download({
        name: downloadFileName,
        format,
        size: downloadSize,
      });
      onDownload?.(format);
    },
    [downloadFileName, downloadSize, onDownload, qrCodeRef],
  );

  return React.useMemo(
    () => ({ value: textValue, copy, download }),
    [copy, download, textValue],
  );
};
