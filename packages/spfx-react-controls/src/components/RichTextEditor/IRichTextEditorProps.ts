import { IBaseProps } from '../baseComponentProps/IBaseProps';
import type { Editor } from '@tiptap/core';

/**
 * Visual variant of the RichTextEditor
 */
export type RichTextEditorVariant = 'default' | 'subtle';

export type RichTextEditorImageCropShape = 'rect' | 'round';

export type RichTextEditorImageOutputType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface IRichTextEditorImageCropOptions {
  /** Enables the crop step before an image is inserted. */
  enabled?: boolean;
  /** Crop aspect ratio. Defaults to 4:3. */
  aspect?: number;
  /** Shape of the crop selection. */
  cropShape?: RichTextEditorImageCropShape;
  /** Minimum zoom value. */
  minZoom?: number;
  /** Maximum zoom value. */
  maxZoom?: number;
  /** Initial rotation in degrees. */
  initialRotation?: number;
  /** MIME type used for the generated image. */
  outputType?: RichTextEditorImageOutputType;
  /** JPEG/WebP quality from 0 to 1. */
  outputQuality?: number;
}

/**
 * Labels for all RichTextEditor controls (used for aria-label and title attributes)
 */
export interface IRichTextEditorLabels {
  boldControlLabel: string;
  hrControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  clearFormattingControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  blockquoteControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  colorPickerControlLabel: string;
  unsetColorControlLabel: string;
  highlightControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  colorControlLabel: (color: string) => string;
  sourceCodeControlLabel: string;
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorExternalLink: string;
  linkEditorInternalLink: string;
  linkEditorSave: string;
  colorPickerCancel: string;
  colorPickerClear: string;
  colorPickerColorPicker: string;
  colorPickerPalette: string;
  colorPickerSave: string;
  colorPickerColorLabel: (color: string) => string;
  tasksControlLabel: string;
  tasksSinkLabel: string;
  tasksLiftLabel: string;
  fontFamilyControlLabel: string;
  fontFamilyDefaultLabel: string;
  imageUploadControlLabel: string;
  bgColorPickerControlLabel: string;
  bgColorPickerColorLabel: (color: string) => string;
  emojiPickerControlLabel: string;
  // Table controls
  tableInsertControlLabel: string;
  tableDeleteControlLabel: string;
  tableAddColumnBeforeControlLabel: string;
  tableAddColumnAfterControlLabel: string;
  tableDeleteColumnControlLabel: string;
  tableAddRowBeforeControlLabel: string;
  tableAddRowAfterControlLabel: string;
  tableDeleteRowControlLabel: string;
  tableMergeOrSplitCellControlLabel: string;
  tableToggleHeaderColumnControlLabel: string;
  tableToggleHeaderRowControlLabel: string;
  tableToggleColumnLinesControlLabel: string;
  tableToggleRowLinesControlLabel: string;
  /** aria-label for the toolbar wrapper element */
  toolbarAriaLabel: string;
}

/**
 * Props for the main RichTextEditor component
 */
export interface IRichTextEditorProps extends IBaseProps {
  /** Initial HTML content for the editor */
  content?: string;
  /** Placeholder text shown when the editor is empty */
  placeholder?: string;
  /** Whether the editor is editable @default true */
  editable?: boolean;
  /** Whether code highlight styles should be added @default true */
  withCodeHighlightStyles?: boolean;
  /** Whether typography styles should be added @default true */
  withTypographyStyles?: boolean;
  /** Labels overrides for controls */
  labels?: Partial<IRichTextEditorLabels>;
  /** Visual variant @default 'default' */
  variant?: RichTextEditorVariant;
  /** Called when source code toggle is clicked */
  onSourceCodeTextSwitch?: (isSourceCodeModeActive: boolean) => void;
  /** Called when editor content changes — receives HTML string and JSON content */
  onContentChange?: (html: string, json: Record<string, unknown>) => void;
  /** Called when editor gains focus */
  onFocus?: (event: FocusEvent) => void;
  /** Called when editor loses focus */
  onBlur?: (event: FocusEvent) => void;
  /** Called when the editor is first created */
  onCreate?: () => void;
  /** Called when the text selection changes */
  onSelectionChange?: () => void;
  /** Font family applied to the editor content area.
   *  Accepts any CSS font-family value — works with `useBrandCenterFonts().defaultFont?.name`
   *  or a plain string like `'Inter, sans-serif'`. */
  fontFamily?: string;
  /** Font families available in the FontFamily toolbar picker.
   *  Typically populated from `useBrandCenterFonts().fontFamilyNames`. */
  fontFamilies?: string[];
  /** Background color of the editor content area (any valid CSS color value, e.g. '#f5f5f5', 'white') */
  contentBackground?: string;
  /** Called when the editor content background changes via BgColorPicker. */
  onContentBackgroundChange?: (backgroundColor: string) => void;
  /** Called on every content change with a complete inline-styled, email-client-safe HTML document */
  onGetContentAsEmailHtml?: (emailHtml: string) => void;
  /** Called when the user selects an image file via the ImageUpload toolbar control.
   *  Receive the File and call `insertImage(src)` to insert it into the editor.
   *  If not provided, images are inserted as base64 data URLs by default. */
  onImageUpload?: (file: File, insertImage: (src: string) => void) => void;
  /** Optional crop step shown after an image is selected. */
  imageCrop?: IRichTextEditorImageCropOptions;
  /** Colors available in the BgColorPicker toolbar control palette.
   *  If not provided, a default palette is used. */
  bgColorPickerColors?: string[];
  /** Child editor components */
  children: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.Toolbar component
 */
export interface IRichTextEditorToolbarProps {
  /** Whether to use sticky positioning @default false */
  sticky?: boolean;
  /** Top offset when sticky @default 0 */
  stickyOffset?: React.CSSProperties['top'];
  /** Children (controls and control groups) */
  children: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.ControlsGroup component
 */
export interface IRichTextEditorControlsGroupProps {
  /** Children (controls) */
  children: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.Control base component
 */
export interface IRichTextEditorControlProps {
  /** Whether the control is active @default false */
  active?: boolean;
  /** Whether the control can be interacted with @default true */
  interactive?: boolean;
  /** Whether the control is disabled */
  disabled?: boolean;
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Mouse down handler */
  onMouseDown?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Aria label */
  'aria-label'?: string;
  /** Title tooltip text */
  title?: string;
  /** Children */
  children?: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for control with icon
 */
export interface IRichTextEditorControlBaseProps extends IRichTextEditorControlProps {
  /** Icon component */
  icon?: React.FC<{ style: React.CSSProperties }>;
}

/**
 * Props for the RichTextEditor.Content component
 */
export interface IRichTextEditorContentProps {
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.Link control
 */
export interface IRichTextEditorLinkControlProps extends Omit<IRichTextEditorControlBaseProps, 'onClick'> {
  /** Whether external link tooltip should be disabled @default false */
  disableTooltips?: boolean;
  /** Initial state for whether the link should open externally @default false */
  initialExternal?: boolean;
}

/**
 * Props for the RichTextEditor.Color control
 */
export interface IRichTextEditorColorControlProps {
  /** Color value (e.g. '#ef457e') */
  color: string;
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.ColorPicker control
 */
export interface IRichTextEditorColorPickerControlProps {
  /** List of colors for the palette */
  colors: string[];
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.BgColorPicker control
 */
export interface IRichTextEditorBgColorPickerControlProps {
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}

/**
 * Configuration for the createControl factory
 */
export interface ICreateControlProps {
  label: keyof IRichTextEditorLabels;
  icon: React.FC<{ style: React.CSSProperties }>;
  isActive?: { name: string; attributes?: Record<string, unknown> | string };
  isDisabled?: (editor: Editor | null) => boolean;
  operation: { name: string; attributes?: Record<string, unknown> | string };
}

/**
 * Props for the RichTextEditor.DragHandle component
 */
export interface IRichTextEditorDragHandleProps {
  /** Enable drag handles for nested blocks (list items, blockquotes, etc.) @default false */
  nested?: boolean;
  /** Called when the hovered node changes */
  onNodeChange?: (data: { node: import('@tiptap/pm/model').Node | null; editor: Editor; pos: number }) => void;
  /** Additional className applied to the handle button */
  className?: string;
  /** Inline styles applied to the handle button */
  style?: React.CSSProperties;
}

/**
 * Props for the RichTextEditor.FontFamily control
 */
export interface IRichTextEditorFontFamilyControlProps {
  /** List of font family names to display in the picker.
   *  When omitted, the control reads fonts from context
   *  (see `fontFamilies` on IRichTextEditorProps). */
  fontFamilies?: string[];
  /** Additional className */
  className?: string;
  /** Inline styles */
  style?: React.CSSProperties;
}
