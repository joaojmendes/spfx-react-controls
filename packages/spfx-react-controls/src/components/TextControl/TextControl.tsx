"use client";

import * as React from "react";
import { cx } from "@emotion/css";
import { Stack } from "../Stack";
import { TextControlContent } from "./TextControlContent";
import { TextControlTableToolbar } from "./TextControlTableToolbar";
import { TextControlToolbar } from "./TextControlToolbar";
import { useTextControlEditor } from "./useTextControlEditor";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";
import type { TextControlHandle, TextControlProps } from "./TextControl.types";

export const TextControl = React.forwardRef<
  TextControlHandle,
  TextControlProps
>(function TextControl(
  {
    value,
    defaultValue,
    onChange,
    editable = true,
    placeholder,
    toolbarVisibility = "always",
    toolbar,
    image,
    link,
    table,
    contentBackground,
    fontFamily,
    fontFamilies,
    minHeight,
    maxHeight,
    toolbarContent,
    renderAiAction,
    renderImagePicker,
    onImageUpload,
    onFocus,
    onBlur,
    className,
    style,
  },
  ref,
) {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const editor = useTextControlEditor({
    content: value ?? defaultValue,
    placeholder,
    editable,
  });
  const onChangeRef = React.useRef(onChange);
  const onFocusRef = React.useRef(onFocus);
  const onBlurRef = React.useRef(onBlur);
  const previousValueRef = React.useRef(value);

  React.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  React.useEffect(() => {
    onFocusRef.current = onFocus;
  }, [onFocus]);
  React.useEffect(() => {
    onBlurRef.current = onBlur;
  }, [onBlur]);

  React.useEffect(() => {
    if (!editor || value === undefined || previousValueRef.current === value) {
      previousValueRef.current = value;
      return;
    }
    if (editor.getHTML() !== value)
      editor.commands.setContent(value, { emitUpdate: false });
    previousValueRef.current = value;
  }, [editor, value]);

  React.useEffect(() => {
    editor?.setEditable(editable);
  }, [editable, editor]);

  React.useEffect(() => {
    if (!editor) return undefined;
    const handleUpdate = (): void => {
      onChangeRef.current?.({
        html: editor.getHTML(),
        json: editor.getJSON() as Record<string, unknown>,
        editor,
      });
    };
    const handleFocus = ({ event }: { event: FocusEvent }): void =>
      onFocusRef.current?.(event);
    const handleBlur = ({ event }: { event: FocusEvent }): void =>
      onBlurRef.current?.(event);
    editor.on("update", handleUpdate);
    editor.on("focus", handleFocus);
    editor.on("blur", handleBlur);
    return () => {
      editor.off("update", handleUpdate);
      editor.off("focus", handleFocus);
      editor.off("blur", handleBlur);
    };
  }, [editor]);

  React.useImperativeHandle(
    ref,
    () => ({
      focus: () => editor?.commands.focus(),
      blur: () => editor?.commands.blur(),
      undo: () => editor?.commands.undo(),
      redo: () => editor?.commands.redo(),
      getHtml: () => editor?.getHTML() ?? "",
      getJson: () => (editor?.getJSON() as Record<string, unknown>) ?? {},
    }),
    [editor],
  );

  const showToolbar = Boolean(
    editor &&
    editable &&
    toolbar?.enabled !== false &&
    toolbarVisibility !== "never",
  );

  return (
    <Stack
      className={cx(styles.root, className)}
      style={style}
      role="region"
      aria-label={strings.editor}
      data-text-control-root=""
    >
      {editor && showToolbar && (
        <TextControlToolbar
          editor={editor}
          editable={editable}
          imageOptions={image}
          linkOptions={link}
          tableOptions={table}
          toolbarOptions={toolbar}
          fontFamilies={fontFamilies}
          onImageUpload={onImageUpload}
          renderImagePicker={renderImagePicker}
          toolbarContent={toolbarContent}
          renderAiAction={renderAiAction}
        />
      )}
      <TextControlContent
        editor={editor}
        editable={editable}
        placeholder={placeholder}
        contentBackground={contentBackground}
        fontFamily={fontFamily}
        minHeight={minHeight}
        maxHeight={maxHeight}
      />
      {editor && showToolbar && <TextControlTableToolbar editor={editor} />}
    </Stack>
  );
});

TextControl.displayName = "TextControl";
