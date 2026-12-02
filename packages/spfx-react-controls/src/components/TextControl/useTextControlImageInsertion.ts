import * as React from 'react';
import type { Editor } from '@tiptap/core';
import type { IRichTextEditorImageCropOptions } from '../RichTextEditor/IRichTextEditorProps';
import type { ICroppedImageResult } from '../RichTextEditor/createCroppedImage';
import type {
  TextControlImageFilePickerResult,
  TextControlImagePickerResult,
  TextControlImageUploadHandler,
} from './TextControlImagePicker.types';
import {
  getTextControlImageAttributes,
  readTextControlImageFileAsDataUrl,
  type TextControlImageAttributes,
} from './textControlImageHelpers';

interface PendingTextControlImageCrop {
  source: string;
  selection: TextControlImageFilePickerResult;
}

export interface UseTextControlImageInsertionOptions {
  editor: Editor;
  editable: boolean;
  crop?: IRichTextEditorImageCropOptions;
  onImageUpload?: TextControlImageUploadHandler;
}

export interface UseTextControlImageInsertionResult {
  cropSource: string | null;
  handleImagePick: (result: TextControlImagePickerResult) => void;
  handleCropApply: (result: ICroppedImageResult) => void;
  cancelCrop: () => void;
}

export const useTextControlImageInsertion = ({
  editor,
  editable,
  crop,
  onImageUpload,
}: UseTextControlImageInsertionOptions): UseTextControlImageInsertionResult => {
  const [pendingCrop, setPendingCrop] = React.useState<PendingTextControlImageCrop | null>(null);

  React.useEffect(() => () => {
    if (pendingCrop) URL.revokeObjectURL(pendingCrop.source);
  }, [pendingCrop]);

  const insertImage = React.useCallback((attributes: TextControlImageAttributes): void => {
    if (!editable || !editor.isEditable) return;
    editor.chain().focus().setImage(attributes).run();
  }, [editable, editor]);

  const insertFile = React.useCallback((
    selection: TextControlImageFilePickerResult,
    file: File,
  ): void => {
    const insertUploadedImage = (src: string): void => {
      const attributes = getTextControlImageAttributes(selection, src);
      if (attributes) insertImage(attributes);
    };

    if (onImageUpload) {
      onImageUpload(file, insertUploadedImage);
      return;
    }

    void readTextControlImageFileAsDataUrl(file).then(insertUploadedImage, () => undefined);
  }, [insertImage, onImageUpload]);

  const handleImagePick = React.useCallback((selection: TextControlImagePickerResult): void => {
    if (!editable || !editor.isEditable) return;

    if (selection.kind === 'url') {
      const attributes = getTextControlImageAttributes(selection, selection.src);
      if (attributes) insertImage(attributes);
      return;
    }

    if (crop?.enabled) {
      setPendingCrop({
        source: URL.createObjectURL(selection.file),
        selection,
      });
      return;
    }

    insertFile(selection, selection.file);
  }, [crop?.enabled, editable, editor, insertFile, insertImage]);

  const handleCropApply = React.useCallback((result: ICroppedImageResult): void => {
    if (!pendingCrop) return;
    if (editable && editor.isEditable) {
      if (onImageUpload) {
        const insertUploadedImage = (src: string): void => {
          const attributes = getTextControlImageAttributes(pendingCrop.selection, src);
          if (attributes) insertImage(attributes);
        };
        onImageUpload(result.file, insertUploadedImage);
      } else {
        const attributes = getTextControlImageAttributes(pendingCrop.selection, result.dataUrl);
        if (attributes) insertImage(attributes);
      }
    }
    setPendingCrop(null);
  }, [editable, editor, insertImage, onImageUpload, pendingCrop]);

  const cancelCrop = React.useCallback((): void => setPendingCrop(null), []);

  return {
    cropSource: pendingCrop?.source ?? null,
    handleImagePick,
    handleCropApply,
    cancelCrop,
  };
};
