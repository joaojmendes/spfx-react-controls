import * as React from 'react';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconImageUpload } from './Icons';
import { RichTextEditorImageCropDialog } from './RichTextEditorImageCropDialog';
import type { ICroppedImageResult } from './createCroppedImage';
import type { IRichTextEditorControlBaseProps } from './IRichTextEditorProps';

/**
 * Toolbar control that lets users insert images into the editor.
 *
 * - If `onImageUpload` is provided on `<RichTextEditor>`, it is called with the
 *   selected `File` and an `insertImage(src)` callback — giving the consumer full
 *   control (e.g. upload to a server and insert the resulting URL).
 * - If no `onImageUpload` prop is provided, the image is read as a base64 data
 *   URL and inserted directly into the editor content.
 *
 * Requires TipTap's Image extension to be included in the editor extensions:
 * ```
 * import Image from '@tiptap/extension-image';
 * useEditor({ extensions: [..., Image] });
 * ```
 */
export const RichTextEditorImageUploadControl: React.FC<
  Omit<IRichTextEditorControlBaseProps, 'icon'>
> = (props) => {
  const { editor, labels, editable, imageCrop, onImageUpload } = useRichTextEditorContext();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [cropImageSrc, setCropImageSrc] = React.useState<string | null>(null);

  const insertImage = React.useCallback(
    (src: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (editor?.commands as any).setImage({ src });
    },
    [editor],
  );

  const handleClick = React.useCallback(() => {
    if (!editable) return;
    fileInputRef.current?.click();
  }, [editable]);

  const releaseCropImage = React.useCallback((): void => {
    setCropImageSrc((currentSrc) => {
      if (currentSrc) {
        URL.revokeObjectURL(currentSrc);
      }
      return null;
    });
  }, []);

  React.useEffect(() => () => {
    if (cropImageSrc) {
      URL.revokeObjectURL(cropImageSrc);
    }
  }, [cropImageSrc]);

  React.useEffect(() => {
    if ((!editable || !imageCrop?.enabled) && cropImageSrc) {
      releaseCropImage();
    }
  }, [cropImageSrc, editable, imageCrop?.enabled, releaseCropImage]);

  const handleCropApply = React.useCallback(
    (result: ICroppedImageResult): void => {
      if (onImageUpload) {
        onImageUpload(result.file, insertImage);
      } else {
        insertImage(result.dataUrl);
      }
      releaseCropImage();
    },
    [insertImage, onImageUpload, releaseCropImage],
  );

  const handleFileChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!editable) {
        event.target.value = '';
        return;
      }

      if (imageCrop?.enabled) {
        setCropImageSrc(URL.createObjectURL(file));
      } else if (onImageUpload) {
        onImageUpload(file, insertImage);
      } else {
        // Default behaviour: insert as base64 data URL
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            insertImage(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }

      // Reset input so the same file can be re-selected
      event.target.value = '';
    },
    [editable, imageCrop?.enabled, onImageUpload, insertImage],
  );

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />
      <RichTextEditorControlBase
        {...props}
        icon={IconImageUpload}
        aria-label={props['aria-label'] ?? labels.imageUploadControlLabel}
        title={props.title ?? labels.imageUploadControlLabel}
        onClick={handleClick}
      />
      {cropImageSrc && (
        <RichTextEditorImageCropDialog
          open={true}
          imageSrc={cropImageSrc}
          options={imageCrop}
          onCancel={releaseCropImage}
          onApply={handleCropApply}
        />
      )}
    </>
  );
};

RichTextEditorImageUploadControl.displayName = 'RichTextEditorImageUploadControl';
