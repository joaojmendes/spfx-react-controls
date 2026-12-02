import { createContext, useContext } from 'react';
import type { Editor } from '@tiptap/react';
import type {
  IRichTextEditorImageCropOptions,
  IRichTextEditorLabels,
  RichTextEditorVariant,
} from './IRichTextEditorProps';

export interface IRichTextEditorContextValue {
  editor: Editor | null;
  editable: boolean;
  labels: IRichTextEditorLabels;
  withCodeHighlightStyles: boolean;
  withTypographyStyles: boolean;
  variant: RichTextEditorVariant;
  onSourceCodeTextSwitch?: (isSourceCodeModeActive: boolean) => void;
  onContentChange?: (html: string, json: Record<string, unknown>) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onCreate?: () => void;
  onSelectionChange?: () => void;
  fontFamily?: string;
  fontFamilies?: string[];
  contentBackground?: string;
  bgColor: string;
  setBgColor: (color: string) => void;
  bgColorPickerColors: string[];
  showTableColumnLines: boolean;
  showTableRowLines: boolean;
  toggleTableColumnLines: () => void;
  toggleTableRowLines: () => void;
  onGetContentAsEmailHtml?: (emailHtml: string) => void;
  onImageUpload?: (file: File, insertImage: (src: string) => void) => void;
  imageCrop?: IRichTextEditorImageCropOptions;
}

const RichTextEditorContext = createContext<IRichTextEditorContextValue | null>(null);

export const RichTextEditorProvider = RichTextEditorContext.Provider;

export function useRichTextEditorContext(): IRichTextEditorContextValue {
  const ctx = useContext(RichTextEditorContext);
  if (!ctx) {
    throw new Error('RichTextEditor component was not found in tree');
  }
  return ctx;
}
