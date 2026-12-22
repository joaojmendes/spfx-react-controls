import * as React from 'react';
import { RichTextEditorImageCropDialog } from '../RichTextEditor/RichTextEditorImageCropDialog';
import { TextControlImagePickerTrigger } from './TextControlImagePickerTrigger';
import { TextControlLocalImagePicker } from './TextControlLocalImagePicker';
import { DEFAULT_TEXT_CONTROL_IMAGE_ACCEPT } from './textControlImageHelpers';
import { useTextControlImageInsertion } from './useTextControlImageInsertion';

export type { TextControlImageUploadProps } from './ITextControlImageUploadProps';
import type { TextControlImageUploadProps } from './ITextControlImageUploadProps';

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
