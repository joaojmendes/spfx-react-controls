import * as React from 'react';
import type { Editor } from '@tiptap/core';
import { RichTextEditorImageCropDialog } from '../RichTextEditor/RichTextEditorImageCropDialog';
import type { TextControlImageOptions } from './TextControl.types';
import type {
  TextControlImageUploadHandler,
  TextControlRenderImagePicker,
} from './TextControlImagePicker.types';
import { TextControlImagePickerTrigger } from './TextControlImagePickerTrigger';
import { TextControlLocalImagePicker } from './TextControlLocalImagePicker';
import { DEFAULT_TEXT_CONTROL_IMAGE_ACCEPT } from './textControlImageHelpers';
import { useTextControlImageInsertion } from './useTextControlImageInsertion';

export interface TextControlImageUploadProps {
  editor: Editor;
  editable: boolean;
  options?: TextControlImageOptions;
  onImageUpload?: TextControlImageUploadHandler;
  renderImagePicker?: TextControlRenderImagePicker;
}

export const TextControlImageUpload: React.FC<TextControlImageUploadProps> = ({
  editor,
  editable,
  options,
  onImageUpload,
  renderImagePicker,
}) => {
  const disabled = !editable || options?.enabled === false;
  const accept = options?.accept ?? DEFAULT_TEXT_CONTROL_IMAGE_ACCEPT;
  const {
    cropSource,
    handleImagePick,
    handleCropApply,
    cancelCrop,
  } = useTextControlImageInsertion({
    editor,
    editable: !disabled,
    crop: options?.crop,
    onImageUpload,
  });

  const picker = renderImagePicker
    ? renderImagePicker({
      trigger: <TextControlImagePickerTrigger disabled={disabled} />,
      disabled,
      accept,
      onPick: handleImagePick,
    })
    : (
      <TextControlLocalImagePicker
        accept={accept}
        disabled={disabled}
        onPick={handleImagePick}
      />
    );

  return (
    <>
      {picker}
      {cropSource && (
        <RichTextEditorImageCropDialog
          open
          imageSrc={cropSource}
          options={options?.crop}
          onCancel={cancelCrop}
          onApply={handleCropApply}
        />
      )}
    </>
  );
};

TextControlImageUpload.displayName = 'TextControlImageUpload';
