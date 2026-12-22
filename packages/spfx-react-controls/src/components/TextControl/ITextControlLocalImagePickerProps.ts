import type { TextControlImagePickerResult } from './TextControlImagePicker.types';

export interface TextControlLocalImagePickerProps {
  accept: string;
  disabled: boolean;
  onPick: (result: TextControlImagePickerResult) => void;
}
