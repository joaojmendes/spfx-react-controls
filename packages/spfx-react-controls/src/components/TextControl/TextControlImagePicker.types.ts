import type * as React from 'react';

interface TextControlImagePickerMetadata {
  /** Accessible alternative text stored on the inserted image. */
  alt?: string;
  /** Optional image title stored on the inserted image. */
  title?: string;
}

/** A local or remotely downloaded file selected by a host image picker. */
export interface TextControlImageFilePickerResult extends TextControlImagePickerMetadata {
  kind: 'file';
  file: File;
}

/** An image URL selected by a host image picker. */
export interface TextControlImageUrlPickerResult extends TextControlImagePickerMetadata {
  kind: 'url';
  src: string;
}

export type TextControlImagePickerResult =
  | TextControlImageFilePickerResult
  | TextControlImageUrlPickerResult;

export interface TextControlImagePickerRenderProps {
  /** The standard TextControl Fluent UI toolbar trigger. */
  trigger: React.ReactElement;
  /** Whether image selection is currently disabled. */
  disabled: boolean;
  /** The accepted MIME types configured through TextControl.image.accept. */
  accept: string;
  /** Reports the selected URL or File back to TextControl. */
  onPick: (result: TextControlImagePickerResult) => void;
}

/** Renders a host-defined image picker while preserving the TextControl trigger. */
export type TextControlRenderImagePicker = (
  props: TextControlImagePickerRenderProps,
) => React.ReactNode;

/** Uploads an image File and inserts the final image URL through the supplied callback. */
export type TextControlImageUploadHandler = (
  file: File,
  insertImage: (src: string) => void,
) => void;
