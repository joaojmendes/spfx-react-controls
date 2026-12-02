import * as React from "react";
import { cx } from "@emotion/css";
import { RichTextEditorProvider } from "./RichTextEditorContext";
import { useRichTextEditorStyles } from "./useRichTextEditorStyles";
import { useRichTextEditor } from "./useRichTextEditor";
import { RichTextEditorToolbar } from "./RichTextEditorToolbar";
import { RichTextEditorContent } from "./RichTextEditorContent";
import { RichTextEditorControlsGroup } from "./RichTextEditorControlsGroup";
import {
  RichTextEditorControl,
  RichTextEditorControlBase,
} from "./RichTextEditorControl";
import { RichTextEditorLinkControl } from "./RichTextEditorLinkControl";
import { RichTextEditorColorControl } from "./RichTextEditorColorControl";
import { RichTextEditorColorPickerControl } from "./RichTextEditorColorPickerControl";
import { RichTextEditorSourceCodeControl } from "./RichTextEditorSourceCodeControl";
import { RichTextEditorFontFamilyControl } from "./RichTextEditorFontFamilyControl";
import { RichTextEditorImageUploadControl } from "./RichTextEditorImageUploadControl";
import { RichTextEditorBgColorPickerControl } from './RichTextEditorBgColorPickerControl';
import { RichTextEditorDragHandle } from './RichTextEditorDragHandle';
import { RichTextEditorEmojiPickerControl } from './RichTextEditorEmojiPickerControl';
import { RichTextEditorTableControls } from './RichTextEditorTableControls';
import {
  BoldControl,
  ItalicControl,
  UnderlineControl,
  StrikeThroughControl,
  ClearFormattingControl,
  UnlinkControl,
  BulletListControl,
  OrderedListControl,
  H1Control,
  H2Control,
  H3Control,
  H4Control,
  H5Control,
  H6Control,
  BlockquoteControl,
  AlignLeftControl,
  AlignRightControl,
  AlignCenterControl,
  AlignJustifyControl,
  SubscriptControl,
  SuperscriptControl,
  CodeControl,
  CodeBlockControl,
  HighlightControl,
  HrControl,
  UnsetColorControl,
  UndoControl,
  RedoControl,
  TaskListControl,
  TaskListSinkControl,
  TaskListLiftControl,
  InsertTableControl,
  DeleteTableControl,
  AddColumnBeforeControl,
  AddColumnAfterControl,
  DeleteColumnControl,
  AddRowBeforeControl,
  AddRowAfterControl,
  DeleteRowControl,
  MergeOrSplitCellControl,
  ToggleHeaderColumnControl,
  ToggleHeaderRowControl,
  ToggleTableColumnLinesControl,
  ToggleTableRowLinesControl,
} from "./controls";
import type {
  IRichTextEditorProps,
  IRichTextEditorLabels,
} from "./IRichTextEditorProps";
import { useRichTextEditorStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_BG_COLORS: string[] = [
  'transparent', 'rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.5)', 'rgba(255, 255, 255, 0.75)',
  'rgba(0, 0, 0, 0.08)', 'rgba(0, 0, 0, 0.16)', 'rgba(0, 0, 0, 0.24)', 'rgba(0, 0, 0, 0.32)',
  '#ffffff', '#f8f9fa', '#f1f3f5', '#e9ecef',
  '#fff9db', '#fff3bf', '#ffec99', '#ffe066',
  '#e6f7ff', '#bae7ff', '#91d5ff', '#69c0ff',
  '#f6ffed', '#d9f7be', '#b7eb8f', '#95de64',
  '#fff2f0', '#ffccc7', '#ffa39e', '#ff7875',
  '#f9f0ff', '#efdbff', '#d3adf7', '#b37feb',
];

const RichTextEditorBase: React.FC<IRichTextEditorProps> = ({
  content,
  placeholder,
  editable,
  withCodeHighlightStyles = true,
  withTypographyStyles = true,
  labels: userLabels,
  variant = "default",
  onSourceCodeTextSwitch,
  onContentChange,
  onFocus,
  onBlur,
  onCreate,
  onSelectionChange,
  fontFamily,
  fontFamilies,
  contentBackground,
  onContentBackgroundChange,
  bgColorPickerColors,
  onGetContentAsEmailHtml,
  onImageUpload,
  imageCrop,
  children,
  className,
  style,
}) => {
  const isEditable = editable !== false;
  const styles = useRichTextEditorStyles(variant);
  const locStrings = useRichTextEditorStrings();

  // Build base labels from localization strings; function fields derive from locStrings
  const baseLabels = React.useMemo<IRichTextEditorLabels>(() => ({
    ...locStrings,
    colorControlLabel: (color: string) => `${locStrings.setTextColorLabel} ${color}`,
    colorPickerColorLabel: (color: string) => `${locStrings.setTextColorLabel} ${color}`,
    bgColorPickerColorLabel: (color: string) => `${locStrings.setBackgroundColorLabel} ${color}`,
  }), [locStrings]);

  // The editor is always owned internally — clients never touch TipTap directly.
  const editor = useRichTextEditor({ content, placeholder, editable: isEditable });

  React.useEffect(() => {
    editor?.setEditable(isEditable);
  }, [editor, isEditable]);

  const previousContentRef = React.useRef(content);
  React.useEffect(() => {
    if (!editor || content === undefined || previousContentRef.current === content) {
      previousContentRef.current = content;
      return;
    }

    if (editor.getHTML() !== content) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
    previousContentRef.current = content;
  }, [content, editor]);

  // Re-render toolbar controls whenever the editor selection or content changes,
  // because TipTap v3 useEditor() does not re-render on transactions by default.
  // The counter (editorVersion) is included in the contextValue useMemo deps so
  // the context object is always a fresh reference when selection/state changes.
  const [editorVersion, forceUpdate] = React.useReducer((x: number) => x + 1, 0);
  React.useEffect(() => {
    if (!editor) return;
    editor.on('selectionUpdate', forceUpdate);
    editor.on('transaction', forceUpdate);
    return () => {
      editor.off('selectionUpdate', forceUpdate);
      editor.off('transaction', forceUpdate);
    };
  }, [editor]);

  const [showTableColumnLines, setShowTableColumnLines] = React.useState(true);
  const [showTableRowLines, setShowTableRowLines] = React.useState(true);
  const toggleTableColumnLines = React.useCallback(() => setShowTableColumnLines(v => !v), []);
  const toggleTableRowLines = React.useCallback(() => setShowTableRowLines(v => !v), []);

  // Background color state — managed internally so BgColorPicker is self-contained
  const [bgColor, setBgColor] = React.useState(contentBackground ?? '');

  const handleBgColorChange = React.useCallback(
    (backgroundColor: string): void => {
      setBgColor(backgroundColor);
      onContentBackgroundChange?.(backgroundColor);
    },
    [onContentBackgroundChange],
  );

  // Sync bgColor when the contentBackground prop changes externally
  React.useEffect(() => {
    setBgColor(contentBackground ?? '');
  }, [contentBackground]);

  const labels = React.useMemo<IRichTextEditorLabels>(
    () => ({ ...baseLabels, ...userLabels }),
    [baseLabels, userLabels],
  );

  const contextValue = React.useMemo(
    () => ({
      editor,
      editable: isEditable,
      labels,
      withCodeHighlightStyles,
      withTypographyStyles,
      variant,
      onSourceCodeTextSwitch,
      onContentChange,
      onFocus,
      onBlur,
      onCreate,
      onSelectionChange,
      fontFamily,
      fontFamilies,
      contentBackground,
      bgColor,
      setBgColor: handleBgColorChange,
      bgColorPickerColors: bgColorPickerColors ?? DEFAULT_BG_COLORS,
      showTableColumnLines,
      showTableRowLines,
      toggleTableColumnLines,
      toggleTableRowLines,
      onGetContentAsEmailHtml,
      onImageUpload,
      imageCrop,
    }),
    [
      editor,
      isEditable,
      editorVersion,
      labels,
      withCodeHighlightStyles,
      withTypographyStyles,
      variant,
      onSourceCodeTextSwitch,
      onContentChange,
      onFocus,
      onBlur,
      onCreate,
      onSelectionChange,
      fontFamily,
      fontFamilies,
      contentBackground,
      bgColor,
      handleBgColorChange,
      bgColorPickerColors,
      showTableColumnLines,
      showTableRowLines,
      toggleTableColumnLines,
      toggleTableRowLines,
      onGetContentAsEmailHtml,
      onImageUpload,
      imageCrop,
    ],
  );

  return (
    <RichTextEditorProvider value={contextValue}>
      <div className={cx(styles.root, className)} style={style}>
        {children}
      </div>
    </RichTextEditorProvider>
  );
};

RichTextEditorBase.displayName = "RichTextEditor";

/**
 * Fluent UI 9 RichTextEditor — a wrapper around TipTap with toolbar controls,
 * link editing, color picking, and full localization support.
 *
 * Uses the compound component pattern with static sub-components:
 * ```
 * <RichTextEditor editor={editor}>
 *   <RichTextEditor.Toolbar>
 *     <RichTextEditor.ControlsGroup>
 *       <RichTextEditor.Bold />
 *       <RichTextEditor.Italic />
 *     </RichTextEditor.ControlsGroup>
 *   </RichTextEditor.Toolbar>
 *   <RichTextEditor.Content />
 * </RichTextEditor>
 * ```
 */
export const RichTextEditor = Object.assign(RichTextEditorBase, {
  Toolbar: RichTextEditorToolbar,
  Content: RichTextEditorContent,
  ControlsGroup: RichTextEditorControlsGroup,
  Control: RichTextEditorControl,
  ControlBase: RichTextEditorControlBase,
  // Formatting
  Bold: BoldControl,
  Italic: ItalicControl,
  Underline: UnderlineControl,
  Strikethrough: StrikeThroughControl,
  ClearFormatting: ClearFormattingControl,
  // Headings
  H1: H1Control,
  H2: H2Control,
  H3: H3Control,
  H4: H4Control,
  H5: H5Control,
  H6: H6Control,
  // Lists
  BulletList: BulletListControl,
  OrderedList: OrderedListControl,
  // Misc
  Blockquote: BlockquoteControl,
  Link: RichTextEditorLinkControl,
  Unlink: UnlinkControl,
  // Alignment
  AlignLeft: AlignLeftControl,
  AlignRight: AlignRightControl,
  AlignCenter: AlignCenterControl,
  AlignJustify: AlignJustifyControl,
  // Code
  Code: CodeControl,
  CodeBlock: CodeBlockControl,
  // Script
  Subscript: SubscriptControl,
  Superscript: SuperscriptControl,
  // Color
  Color: RichTextEditorColorControl,
  ColorPicker: RichTextEditorColorPickerControl,
  Highlight: HighlightControl,
  UnsetColor: UnsetColorControl,
  Hr: HrControl,
  // History
  Undo: UndoControl,
  Redo: RedoControl,
  // Task list
  TaskList: TaskListControl,
  TaskListSink: TaskListSinkControl,
  TaskListLift: TaskListLiftControl,
  // Source code
  SourceCode: RichTextEditorSourceCodeControl,
  // Font family
  FontFamily: RichTextEditorFontFamilyControl,
  ImageUpload: RichTextEditorImageUploadControl,
  BgColorPicker: RichTextEditorBgColorPickerControl,
  EmojiPicker: RichTextEditorEmojiPickerControl,
  DragHandle: RichTextEditorDragHandle,
  // Table
  TableActiveControls: RichTextEditorTableControls,
  InsertTable: InsertTableControl,
  DeleteTable: DeleteTableControl,
  AddColumnBefore: AddColumnBeforeControl,
  AddColumnAfter: AddColumnAfterControl,
  DeleteColumn: DeleteColumnControl,
  AddRowBefore: AddRowBeforeControl,
  AddRowAfter: AddRowAfterControl,
  DeleteRow: DeleteRowControl,
  MergeOrSplitCell: MergeOrSplitCellControl,
  ToggleHeaderColumn: ToggleHeaderColumnControl,
  ToggleHeaderRow: ToggleHeaderRowControl,
  ToggleTableColumnLines: ToggleTableColumnLinesControl,
  ToggleTableRowLines: ToggleTableRowLinesControl,
});
