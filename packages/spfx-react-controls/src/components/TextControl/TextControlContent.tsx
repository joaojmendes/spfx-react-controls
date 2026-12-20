import * as React from "react";
import { EditorContent } from "@tiptap/react";
import { Stack } from "../Stack";
import { useTextControlStyles } from "./useTextControlStyles";
import type { TextControlContentProps } from "./TextControl.types";

export const TextControlContent: React.FC<TextControlContentProps> = ({
  editor,
  editable,
  appearance = "default",
  className,
  style,
  contentBackground,
  contentColor,
  padding,
  fontFamily,
  minHeight,
  maxHeight,
}) => {
  const styles = useTextControlStyles();
  const appearanceClassName =
    appearance === "overlay" ? styles.contentOverlay : styles.content;

  return (
    <Stack
      className={`${appearanceClassName} ${className ?? ""}`}
      data-text-control-appearance={appearance}
      role={editable ? "textbox" : "document"}
      aria-multiline={editable ? true : undefined}
      data-editable={editable}
      data-text-control-scroll-container=""
      style={{
        ...style,
        ...(contentBackground ? { backgroundColor: contentBackground } : {}),
        ...(contentColor ? { color: contentColor } : {}),
        ...(padding !== undefined
          ? { padding: typeof padding === "number" ? `${padding}px` : padding }
          : {}),
        ...(fontFamily ? { fontFamily } : {}),
        ...(minHeight !== undefined ? { minHeight } : {}),
        ...(maxHeight !== undefined ? { maxHeight } : {}),
      }}
    >
      <EditorContent editor={editor} />
    </Stack>
  );
};

TextControlContent.displayName = "TextControlContent";
