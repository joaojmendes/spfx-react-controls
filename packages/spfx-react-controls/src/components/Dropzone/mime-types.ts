/**
 * Common MIME type constants for use with the Dropzone `accept` prop.
 */
export const MIME_TYPES = {
  // Images
  png: 'image/png',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',

  // Video
  mp4: 'video/mp4',

  // Archives
  zip: 'application/zip',
  rar: 'application/x-rar',
  '7z': 'application/x-7z-compressed',

  // Documents
  csv: 'text/csv',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',

  // Executables
  exe: 'application/vnd.microsoft.portable-executable',
} as const;

/** All image MIME types */
export const IMAGE_MIME_TYPE = [
  MIME_TYPES.png,
  MIME_TYPES.gif,
  MIME_TYPES.jpeg,
  MIME_TYPES.svg,
  MIME_TYPES.webp,
  MIME_TYPES.avif,
  MIME_TYPES.heic,
  MIME_TYPES.heif,
];

/** PDF MIME type */
export const PDF_MIME_TYPE = [MIME_TYPES.pdf];

/** Microsoft Word MIME types */
export const MS_WORD_MIME_TYPE = [MIME_TYPES.doc, MIME_TYPES.docx];

/** Microsoft Excel MIME types */
export const MS_EXCEL_MIME_TYPE = [MIME_TYPES.xls, MIME_TYPES.xlsx];

/** Microsoft PowerPoint MIME types */
export const MS_POWERPOINT_MIME_TYPE = [MIME_TYPES.ppt, MIME_TYPES.pptx];

/** Executable MIME type */
export const EXE_MIME_TYPE = [MIME_TYPES.exe];
