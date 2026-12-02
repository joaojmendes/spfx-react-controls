import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';

const BYTE_UNITS = ['KB', 'MB', 'GB', 'TB'] as const;
const BYTES_PER_UNIT = 1024;
const SINGLE_DECIMAL_THRESHOLD = 10;

/** Formats a byte count using the current locale. */
export const formatFileSize = (bytes?: number): string => {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '';
  }
  if (bytes < BYTES_PER_UNIT) {
    return `${bytes} B`;
  }

  let value = bytes / BYTES_PER_UNIT;
  let unitIndex = 0;
  while (value >= BYTES_PER_UNIT && unitIndex < BYTE_UNITS.length - 1) {
    value /= BYTES_PER_UNIT;
    unitIndex += 1;
  }

  const decimals = value >= SINGLE_DECIMAL_THRESHOLD ? 0 : 1;
  return `${value.toFixed(decimals)} ${BYTE_UNITS[unitIndex]}`;
};

/** Formats an ISO date using the current locale. */
export const formatDate = (value?: string): string => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
};

/** Replaces `{0}`, `{1}`, … placeholders in a localized string. */
export const formatTemplate = (
  template: string,
  ...values: ReadonlyArray<string | number>
): string =>
  values.reduce<string>(
    (result, value, index) =>
      result.replace(new RegExp(`\\{${index}\\}`, 'g'), String(value)),
    template,
  );

/** Projects a staged `File` onto the attachment shape so both render alike. */
export const toPendingAttachment = (file: File): IListItemAttachmentFile => ({
  FileName: file.name,
  ServerRelativeUrl: '',
  Length: file.size,
});

/** Stable React key for an attachment, distinguishing staged from saved files. */
export const getAttachmentKey = (
  file: IListItemAttachmentFile,
  isPending: boolean,
): string => `${file.FileName}-${isPending ? 'pending' : 'saved'}`;

/** Extensions rendered as an inline thumbnail instead of a file-type glyph. */
const IMAGE_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'gif',
  'bmp',
  'webp',
  'svg',
  'avif',
]);

/** True when the attachment can be previewed as an image. */
export const isImageAttachment = (fileName: string): boolean => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  return extension !== undefined && IMAGE_EXTENSIONS.has(extension);
};

/**
 * Absolute URL used to render an attachment thumbnail.
 *
 * Returns `undefined` for staged files (no server URL yet) and for non-image
 * types, so callers fall back to the file-type glyph.
 */
export const getAttachmentPreviewUrl = (
  file: IListItemAttachmentFile,
  webUrl: string,
): string | undefined => {
  if (!file.ServerRelativeUrl || !isImageAttachment(file.FileName)) {
    return undefined;
  }
  if (/^https?:\/\//i.test(file.ServerRelativeUrl)) {
    return file.ServerRelativeUrl;
  }
  return `${webUrl.replace(/\/$/, '')}${file.ServerRelativeUrl}`;
};
