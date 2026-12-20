import type * as React from 'react';
import type { Editor } from '@tiptap/core';
import type { IBaseProps } from '../BaseComponentProps/IBaseProps';
import type { IRichTextEditorImageCropOptions } from '../RichTextEditor/IRichTextEditorProps';
import type {
  TextControlImageUploadHandler,
  TextControlRenderImagePicker,
} from './TextControlImagePicker.types';
import type { IBrandCenterFont } from '../../models/IBrandCenterFonts';
import type { ITextControlFont } from './TextControlFont';

export type { ITextControlFont } from './TextControlFont';

export type TextControlFontFamilySource = ITextControlFont['source'];

export type TextControlToolbarVisibility = 'always' | 'never';
export type TextControlBlockStyle =
  | 'normal'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'no-spacing'
  | 'pull-quote'
  | 'monospaced';
export type TextControlAlignment = 'left' | 'center' | 'right' | 'justify';
export type TextControlBulletListStyle = 'disc' | 'circle' | 'square';
export type TextControlNumberListStyle =
  | 'decimal'
  | 'upper-alpha'
  | 'lower-alpha'
  | 'upper-roman'
  | 'lower-roman';
export type TextControlListStyle = TextControlBulletListStyle | TextControlNumberListStyle;
export type TextControlTableBorderStyle =
  | 'bordered'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'outside'
  | 'inside'
  | 'horizontal'
  | 'vertical'
  | 'borderless';
export type TextControlTableBorderWeight = 'thin' | 'medium' | 'thick';
export type TextControlTableBorderLineStyle = 'solid' | 'dashed' | 'dotted' | 'double';
export type TextControlTableStyle =
  | 'plain'
  | 'subtle-header'
  | 'header'
  | 'alternating-rows'
  | 'column-header';
export type TextControlTableAccent = 'brand' | 'neutral' | 'red' | 'green' | 'purple' | 'orange';
export type TextControlTableBorderColor = TextControlTableAccent;
export type TextControlTableAlignment = 'left' | 'center' | 'right';
export type TextControlTableCellHorizontalAlignment = 'left' | 'center' | 'right';
export type TextControlTableCellVerticalAlignment = 'top' | 'middle' | 'bottom';
export type TextControlCssColor =
  | `var(--${string})`
  | `#${string}`
  | `rgb(${string})`
  | `rgba(${string})`
  | `hsl(${string})`
  | `hsla(${string})`;
export type TextControlTableCellFill = 'none' | TextControlTableAccent | TextControlCssColor;

export interface TextControlChange {
  html: string;
  json: Record<string, unknown>;
  editor: Editor;
}

export interface TextControlImageOptions {
  enabled?: boolean;
  accept?: string;
  crop?: IRichTextEditorImageCropOptions;
}

export interface TextControlLinkOptions {
  allowExternalLinks?: boolean;
  defaultTarget?: '_self' | '_blank';
}

export interface TextControlTableOptions {
  enabled?: boolean;
  maxRows?: number;
  maxColumns?: number;
  /** Border style assigned to tables inserted from the toolbar. Default: bordered. */
  defaultBorderStyle?: TextControlTableBorderStyle;
}

export interface TextControlToolbarOptions {
  enabled?: boolean;
  showFormatPainter?: boolean;
  showInsertImage?: boolean;
  showInsertTable?: boolean;
  showAiAction?: boolean;
}

export interface TextControlProps extends Omit<IBaseProps, 'styles'> {
  value?: string;
  defaultValue?: string;
  onChange?: (change: TextControlChange) => void;
  editable?: boolean;
  placeholder?: string;
  toolbarVisibility?: TextControlToolbarVisibility;
  toolbar?: TextControlToolbarOptions;
  image?: TextControlImageOptions;
  link?: TextControlLinkOptions;
  table?: TextControlTableOptions;
  contentBackground?: string;
  fontFamily?: string;
  /**
   * Font families offered by the toolbar font family picker, provided by the
   * consuming application so TextControl stays independent of SharePoint and
   * storage. Accepts `IBrandCenterFont[]` from `useBrandCenterFonts` (entries
   * without a `source` are treated as Brand Center fonts) and `ITextControlFont`
   * descriptors for system or custom fonts. Standard system fonts always follow
   * the host-provided fonts, and the selected list is de-duplicated by family
   * name (host fonts win). Standard fonts are always available.
   */
  fontFamilies?: ReadonlyArray<ITextControlFont | IBrandCenterFont>;
  minHeight?: string | number;
  maxHeight?: string | number;
  toolbarContent?: React.ReactNode;
  renderAiAction?: (editor: Editor) => React.ReactNode;
  /**
   * Replaces the default local file picker with a host-defined picker.
   * The renderer receives the standard Fluent toolbar trigger and reports either
   * a URL or File through `onPick`. File results retain crop and upload behavior.
   */
  renderImagePicker?: TextControlRenderImagePicker;
  /** Uploads local/custom-picker File results and inserts the resulting URL. */
  onImageUpload?: TextControlImageUploadHandler;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  style?: React.CSSProperties;
}

export interface TextControlHandle {
  focus: () => void;
  blur: () => void;
  undo: () => void;
  redo: () => void;
  getHtml: () => string;
  getJson: () => Record<string, unknown>;
}

export interface TextControlContentProps {
  editor: Editor | null;
  editable: boolean;
  /**
   * Visual appearance of the editing surface.
   * - `default` (default): bordered, opaque Fluent surface. Identical rendering
   *   to previous versions.
   * - `overlay`: additive option for image-over-text compositions. Renders a
   *   transparent surface (no border, no painted background), defaults text to
   *   white while preserving authored inline colors, and keeps a visible focus
   *   indicator. Use `contentBackground` to pass a CSS color string that is
   *   painted exactly once (transparent, solid, or alpha) — the overlay
   *   appearance never adds a second background layer.
   */
  appearance?: 'default' | 'overlay';
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  contentBackground?: string;
  /**
   * Overlay-only text color applied to the content wrapper. Authored inline
   * colors on the text itself always win. Ignored by the default appearance.
   */
  contentColor?: string;
  /**
   * Custom padding for the content surface; the default appearance keeps its
   * built-in padding when this is not provided.
   */
  padding?: string | number;
  fontFamily?: string;
  minHeight?: string | number;
  maxHeight?: string | number;
}

export interface TextControlToolbarProps {
  editor: Editor;
  editable: boolean;
  className?: string;
  style?: React.CSSProperties;
  imageOptions?: TextControlImageOptions;
  linkOptions?: TextControlLinkOptions;
  tableOptions?: TextControlTableOptions;
  toolbarOptions?: TextControlToolbarOptions;
  fontFamilies?: TextControlProps['fontFamilies'];
  onImageUpload?: TextControlImageUploadHandler;
  renderImagePicker?: TextControlRenderImagePicker;
  toolbarContent?: React.ReactNode;
  renderAiAction?: (editor: Editor) => React.ReactNode;
}
