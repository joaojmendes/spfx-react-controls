import type { IRichTextEditorImageCropOptions } from './IRichTextEditorProps';
import type { ICroppedImageResult } from './createCroppedImage';

export interface IRichTextEditorImageCropDialogProps {
  open: boolean;
  imageSrc: string;
  options?: IRichTextEditorImageCropOptions;
  onCancel: () => void;
  onApply: (result: ICroppedImageResult) => void;
}
