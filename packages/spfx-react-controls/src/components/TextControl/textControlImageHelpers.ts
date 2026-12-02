import type { TextControlImagePickerResult } from './TextControlImagePicker.types';

export const DEFAULT_TEXT_CONTROL_IMAGE_ACCEPT = 'image/*';

export interface TextControlImageAttributes {
  src: string;
  alt?: string;
  title?: string;
}

const normalizeOptionalText = (value: string | undefined): string | undefined => {
  const normalizedValue = value?.trim();
  return normalizedValue || undefined;
};

export const getTextControlImageAttributes = (
  result: TextControlImagePickerResult,
  src: string,
): TextControlImageAttributes | null => {
  const normalizedSource = src.trim();
  if (!normalizedSource) return null;

  return {
    src: normalizedSource,
    alt: normalizeOptionalText(result.alt),
    title: normalizeOptionalText(result.title),
  };
};

export const readTextControlImageFileAsDataUrl = (file: File): Promise<string> => (
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('The selected image could not be read.'));
    };
    reader.onerror = () => reject(new Error('The selected image could not be read.'));
    reader.onabort = () => reject(new Error('Reading the selected image was cancelled.'));
    reader.readAsDataURL(file);
  })
);
