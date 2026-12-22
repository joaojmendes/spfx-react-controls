import type { Editor } from '@tiptap/core';
import type { TextControlImageOptions } from './TextControl.types';
import type { TextControlImageUploadHandler, TextControlRenderImagePicker } from './TextControlImagePicker.types';

export interface TextControlImageUploadProps {
  editor: Editor;
  editable: boolean;
  options?: TextControlImageOptions;
  onImageUpload?: TextControlImageUploadHandler;
  renderImagePicker?: TextControlRenderImagePicker;
}
