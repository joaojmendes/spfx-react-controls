import type { QRCodeDownloadFormat, QRCodeProps } from './QRCode.types';

export const DEFAULT_QR_CODE_DOWNLOAD_FORMATS: readonly QRCodeDownloadFormat[] = [
  'svg',
  'png',
  'jpeg',
];

export const getQRCodeTextValue = (value: QRCodeProps['value']): string =>
  Array.isArray(value) ? value.join('') : value;

export const getQRCodeResetKey = (props: QRCodeProps): string =>
  JSON.stringify({
    value: props.value,
    size: props.size,
    level: props.level,
    marginSize: props.marginSize,
    minVersion: props.minVersion,
    boostLevel: props.boostLevel,
    background: props.background,
    gradient: props.gradient,
    dataModulesSettings: props.dataModulesSettings,
    finderPatternOuterSettings: props.finderPatternOuterSettings,
    finderPatternInnerSettings: props.finderPatternInnerSettings,
    imageSettings: props.imageSettings,
  });

export const copyQRCodeValue = async (value: string): Promise<void> => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard access is not available in this environment.');
  }

  const textArea = document.createElement('textarea');
  textArea.value = value;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();

  const copied = document.execCommand('copy');
  document.body.removeChild(textArea);

  if (!copied) {
    throw new Error('The QR code value could not be copied.');
  }
};
