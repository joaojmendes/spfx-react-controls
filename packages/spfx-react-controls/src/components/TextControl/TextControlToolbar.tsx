import * as React from "react";
import {
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  ToggleButton,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowDownRegular,
  ArrowResetRegular,
  ArrowUpRegular,
  Link24Regular,
  MoreHorizontal24Regular,
  PaintBrush24Regular,
  TextBold24Regular,
  TextIndentDecrease24Regular,
  TextIndentIncrease24Regular,
  TextItalic24Regular,
  TextStrikethrough24Regular,
  TextSubscript24Regular,
  TextSuperscript24Regular,
  TextUnderline24Regular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TextControlAlignmentMenu } from "./TextControlAlignmentMenu";
import { TextControlBlockStylePicker } from "./TextControlBlockStylePicker";
import { TextControlBulletListMenu } from "./TextControlBulletListMenu";
import { TextControlFontFamilyPicker } from "./TextControlFontFamilyPicker";
import { TextControlColorPicker } from "./TextControlColorPicker";
import { TextControlFontSizePicker } from "./TextControlFontSizePicker";
import { TextControlImageUpload } from "./TextControlImageUpload";
import { TextControlLinkDialog } from "./TextControlLinkDialog";
import { TextControlNumberListMenu } from "./TextControlNumberListMenu";
import { TextControlTablePicker } from "./TextControlTablePicker";
import { useTextControlStyles } from "./useTextControlStyles";
import {
  applyBlockStyle,
  hasExplicitTextControlFontFamily,
} from "./textControlHelpers";
import type { TextControlToolbarProps } from "./TextControl.types";
import { useTextControlToolbarState } from "./useTextControlToolbarState";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

interface FormatSnapshot {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: string | null;
  highlight: string | null;
  fontSize: string | null;
  fontFamily: string | null;
}

interface ToolbarIconButtonProps {
  label: string;
  icon: React.ReactElement;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

const ToolbarIconButton: React.FC<ToolbarIconButtonProps> = ({
  label,
  icon,
  active = false,
  disabled = false,
  onClick,
}) => {
  const styles = useTextControlStyles();
  return (
    <Tooltip content={label} relationship="label">
      <ToggleButton
        appearance="transparent"
        size="small"
        className={styles.toolbarButton}
        icon={icon}
        aria-label={label}
        title={label}
        checked={active}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
      />
    </Tooltip>
  );
};

export const TextControlToolbar: React.FC<TextControlToolbarProps> = ({
  editor,
  editable,
  className,
  style,
  imageOptions,
  linkOptions,
  tableOptions,
  toolbarOptions,
  fontFamilies,
  onImageUpload,
  renderImagePicker,
  toolbarContent,
  renderAiAction,
}) => {
  const styles = useTextControlStyles();
  const toolbarState = useTextControlToolbarState(editor);
  const strings = useTextControlStrings();
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [formatSnapshot, setFormatSnapshot] =
    React.useState<FormatSnapshot | null>(null);
  const isDisabled = !editable;

  const copyFormatting = (): void => {
    const textStyle = editor.getAttributes("textStyle");
    const highlight = editor.getAttributes("highlight");
    setFormatSnapshot({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      strike: editor.isActive("strike"),
      color: typeof textStyle.color === "string" ? textStyle.color : null,
      highlight: typeof highlight.color === "string" ? highlight.color : null,
      fontSize:
        typeof textStyle.fontSize === "string" ? textStyle.fontSize : null,
      fontFamily:
        typeof textStyle.fontFamily === "string" ? textStyle.fontFamily : null,
    });
  };

  // Replaces the target selection's character formatting with the copied
  // snapshot: formatting present in the snapshot is applied and, like the
  // SharePoint/Word format painter, formatting missing from the snapshot is
  // cleared so repeated pastes stay idempotent.
  const applyFormatting = (snapshot: FormatSnapshot): void => {
    const chain = editor.chain().focus();
    const marks: Array<[keyof FormatSnapshot, string]> = [
      ["bold", "bold"],
      ["italic", "italic"],
      ["underline", "underline"],
      ["strike", "strike"],
    ];
    for (const [key, mark] of marks) {
      if (snapshot[key] === editor.isActive(mark)) continue;
      if (snapshot[key]) chain.setMark(mark);
      else chain.unsetMark(mark);
    }

    const currentTextStyle = editor.getAttributes("textStyle");
    if (snapshot.color) {
      chain.setColor(snapshot.color);
    } else if (typeof currentTextStyle.color === "string") {
      chain.unsetColor();
    }

    const currentHighlight = editor.getAttributes("highlight");
    if (snapshot.highlight) {
      chain.setHighlight({ color: snapshot.highlight });
    } else if (typeof currentHighlight.color === "string") {
      chain.unsetHighlight();
    }

    const currentFontSize = currentTextStyle.fontSize;
    if (snapshot.fontSize) {
      chain.setFontSize(snapshot.fontSize);
    } else if (typeof currentFontSize === "string") {
      chain.unsetFontSize();
    }

    // getAttributes('textStyle') only reflects the first mark touched by the
    // selection, so removal uses a dedicated detection scan of the whole
    // selection (including whitespace-only nodes, which the visible font
    // state ignores): any explicit family present anywhere must be unset
    // across the entire selection.
    if (snapshot.fontFamily) {
      chain.setFontFamily(snapshot.fontFamily);
    } else if (hasExplicitTextControlFontFamily(editor)) {
      chain.unsetFontFamily();
    }

    chain.run();
  };

  const pasteFormatting = (): void => {
    if (formatSnapshot) applyFormatting(formatSnapshot);
  };

  return (
    <Toolbar
      size="small"
      aria-label={strings.toolbar}
      className={`${styles.toolbar} ${className ?? ""}`}
      style={style}
    >
      <Stack
        direction="horizontal"
        alignItems="center"
        gap={tokens.spacingHorizontalXXS}
        className={styles.toolbarViewport}
      >
        {toolbarOptions?.showFormatPainter !== false && (
          <>
            <ToolbarIconButton
              label={strings.formatPainter}
              icon={<PaintBrush24Regular />}
              active={Boolean(formatSnapshot)}
              disabled={isDisabled && Boolean(formatSnapshot)}
              onClick={formatSnapshot ? pasteFormatting : copyFormatting}
            />
            <ToolbarDivider />
          </>
        )}
        <TextControlBlockStylePicker
          editor={editor}
          value={toolbarState.blockStyle}
        />
        <TextControlFontFamilyPicker
          editor={editor}
          value={toolbarState.fontFamily}
          mixed={toolbarState.fontFamilyMixed}
          fontFamilies={fontFamilies}
        />
        <TextControlFontSizePicker
          editor={editor}
          value={toolbarState.fontSize}
        />
        <ToolbarDivider />
        <ToolbarIconButton
          label={strings.bold}
          icon={<TextBold24Regular />}
          active={toolbarState.bold}
          disabled={isDisabled}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <ToolbarIconButton
          label={strings.italic}
          icon={<TextItalic24Regular />}
          active={toolbarState.italic}
          disabled={isDisabled}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <ToolbarIconButton
          label={strings.underline}
          icon={<TextUnderline24Regular />}
          active={toolbarState.underline}
          disabled={isDisabled}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <TextControlColorPicker
          editor={editor}
          mode="font"
          selectedColor={toolbarState.fontColor}
        />
        <TextControlColorPicker
          editor={editor}
          mode="highlight"
          selectedColor={toolbarState.highlightColor}
        />
        <ToolbarIconButton
          label={strings.link}
          icon={<Link24Regular />}
          active={toolbarState.link}
          disabled={isDisabled}
          onClick={() => setLinkOpen(true)}
        />
        <Menu positioning="below-end">
          <MenuTrigger disableButtonEnhancement>
            <ToolbarButton
              appearance="transparent"
              className={styles.toolbarButton}
              icon={<MoreHorizontal24Regular />}
              aria-label={strings.moreFormatting}
            />
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem
                icon={<TextStrikethrough24Regular />}
                onClick={() => editor.chain().focus().toggleStrike().run()}
              >
                {strings.strikethrough}
              </MenuItem>
              <MenuItem
                icon={<Link24Regular />}
                disabled={!toolbarState.link}
                onClick={() => editor.chain().focus().unsetLink().run()}
              >
                {strings.removeLink}
              </MenuItem>
              <MenuItem
                icon={<TextSuperscript24Regular />}
                onClick={() => editor.chain().focus().toggleSuperscript().run()}
              >
                {strings.superscript}
              </MenuItem>
              <MenuItem
                icon={<TextSubscript24Regular />}
                onClick={() => editor.chain().focus().toggleSubscript().run()}
              >
                {strings.subscript}
              </MenuItem>
              <MenuDivider />
              <MenuItem
                icon={<ArrowResetRegular />}
                onClick={() => editor.chain().focus().unsetAllMarks().run()}
              >
                {strings.clearFormatting}
              </MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
        <ToolbarDivider />
        <TextControlAlignmentMenu
          editor={editor}
          alignment={toolbarState.alignment}
        />
        <TextControlBulletListMenu
          editor={editor}
          active={toolbarState.bulletList}
          selectedStyle={toolbarState.bulletListStyle}
        />
        <TextControlNumberListMenu
          editor={editor}
          active={toolbarState.orderedList}
          selectedStyle={toolbarState.numberListStyle}
          start={toolbarState.numberListStart}
        />
        <Menu positioning="below-end">
          <MenuTrigger disableButtonEnhancement>
            <ToolbarButton
              appearance="transparent"
              className={styles.toolbarButton}
              icon={<MoreHorizontal24Regular />}
              aria-label={strings.listAndParagraphOptions}
            />
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem
                icon={<TextIndentIncrease24Regular />}
                onClick={() =>
                  editor.chain().focus().sinkListItem("listItem").run()
                }
              >
                {strings.indent}
              </MenuItem>
              <MenuItem
                icon={<TextIndentDecrease24Regular />}
                onClick={() =>
                  editor.chain().focus().liftListItem("listItem").run()
                }
              >
                {strings.outdent}
              </MenuItem>
              <MenuDivider />
              <MenuItem
                icon={<ArrowUpRegular />}
                onClick={() => applyBlockStyle(editor, "normal")}
              >
                {strings.normalSpacing}
              </MenuItem>
              <MenuItem
                icon={<ArrowDownRegular />}
                onClick={() => applyBlockStyle(editor, "no-spacing")}
              >
                {strings.noSpacing}
              </MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
        <ToolbarDivider />
        {toolbarOptions?.showInsertImage !== false &&
          imageOptions?.enabled !== false && (
            <TextControlImageUpload
              editor={editor}
              editable={editable}
              options={imageOptions}
              onImageUpload={onImageUpload}
              renderImagePicker={renderImagePicker}
            />
          )}
        {toolbarOptions?.showInsertTable !== false &&
          tableOptions?.enabled !== false && (
            <TextControlTablePicker
              editor={editor}
              disabled={toolbarState.tableActive}
              maxRows={tableOptions?.maxRows}
              maxColumns={tableOptions?.maxColumns}
              defaultBorderStyle={tableOptions?.defaultBorderStyle}
            />
          )}
        {toolbarOptions?.showAiAction !== false && renderAiAction?.(editor)}
        {toolbarContent}
      </Stack>
      <TextControlLinkDialog
        open={linkOpen}
        editor={editor}
        options={linkOptions}
        onClose={() => setLinkOpen(false)}
      />
    </Toolbar>
  );
};

TextControlToolbar.displayName = "TextControlToolbar";
