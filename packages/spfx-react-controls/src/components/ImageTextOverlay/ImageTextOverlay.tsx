"use client";

import * as React from "react";
import { cx } from "@emotion/css";
import { Stack } from "../Stack";
import { BackgroundImage } from "../BackgroundImage";
import { TextControlContent } from "../TextControl/TextControlContent";
import { TextControlTableToolbar } from "../TextControl/TextControlTableToolbar";
import { TextControlToolbar } from "../TextControl/TextControlToolbar";
import { useTextControlEditor } from "../TextControl/useTextControlEditor";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";
import { resolveImageTextOverlayPlacement } from "./ImageTextOverlayContentPosition";
import { useImageTextOverlayContentWidth } from "./useImageTextOverlayContentWidth";
import { useImageTextOverlayStyles } from "./useImageTextOverlayStyles";
import type { IImageTextOverlayProps } from "./IImageTextOverlayProps";

const toCssSize = (value: string | number): string =>
  typeof value === "number" ? `${value}px` : String(value);

/**
 * Clamps the scrim opacity to the [0, 1] range, falling back to 0 for
 * non-finite values.
 */
const clampScrimOpacity = (opacity: number): number =>
  Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 0;

/**
 * Rich text content composed over a background image, combining
 * BackgroundImage with the TextControl toolbar/content/table-toolbar pieces
 * and a single shared TipTap editor instance.
 *
 * Layout: the main toolbar renders in normal flow above the image frame — it
 * is never absolutely positioned. The frame grows with its content; the image
 * and scrim fill the frame via absolutely positioned layers.
 */
export const ImageTextOverlay: React.FC<IImageTextOverlayProps> = function ImageTextOverlay({
  src,
  srcSet,
  sizes,
  alt = "",
  imageOpacity = 1,
  minHeight = "16rem",
  scrimColor = "#000000",
  scrimOpacity = 0,
  value,
  defaultValue,
  onChange,
  editable = true,
  placeholder,
  toolbar,
  fontFamilies,
  fontFamily,
  contentBackground = "transparent",
  contentColor = "#ffffff",
  contentPosition = "bottom-left",
  contentWidth,
  contentPadding = "1.5rem",
  onFocus,
  onBlur,
  className,
  style,
}) {
  const placement = resolveImageTextOverlayPlacement(contentPosition);
  const styles = useImageTextOverlayStyles({ placement });
  const strings = useTextControlStrings();
  const { frameRef, contentWidth: resolvedContentWidth } =
    useImageTextOverlayContentWidth(contentWidth);
  const effectiveScrimOpacity = clampScrimOpacity(scrimOpacity);

  // One shared TipTap editor for the toolbar and the overlay content. The
  // editor instance is created once and survives toolbar visibility changes,
  // mode changes, and container resizes.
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
    if (
      !editor ||
      value === undefined ||
      previousValueRef.current === value
    ) {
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

  const showToolbar = Boolean(
    editor && editable && toolbar?.enabled !== false,
  );

  return (
    <Stack
      className={cx(styles.root, className)}
      style={style}
      role="region"
      aria-label={strings.editor}
      data-image-text-overlay-root=""
      data-text-control-root=""
    >
      {editor && showToolbar && (
        <TextControlToolbar
          editor={editor}
          editable={editable}
          toolbarOptions={toolbar}
          fontFamilies={fontFamilies}
        />
      )}
      <div
        className={styles.frame}
        ref={frameRef}
        data-image-text-overlay-frame=""
        data-image-text-overlay-position={contentPosition}
        style={{
          minHeight: toCssSize(minHeight),
          justifyContent: placement.vertical,
          alignItems: placement.horizontal,
        }}
      >
        <div className={styles.imageLayer} data-image-text-overlay-image-layer="">
          <BackgroundImage
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            opacity={imageOpacity}
          />
        </div>
        <div
          className={styles.contentLayer}
          data-image-text-overlay-content-layer=""
          style={{ width: contentWidth === undefined ? resolvedContentWidth : contentWidth, maxWidth: "100%" }}
        >
          <TextControlContent
            editor={editor}
            editable={editable}
            appearance="overlay"
            placeholder={placeholder}
            contentBackground={contentBackground}
            contentColor={contentColor}
            fontFamily={fontFamily}
            padding={contentPadding}
            style={(editor && editable && toolbar?.enabled === false) ? {} : undefined}
          />
        </div>
        {/* Dedicated scrim layer: the browser composites backgroundColor and
            opacity, so any CSS color (named, hex, rgb(), rgba(), hsl(), var())
            works and an alpha color combines naturally with layer opacity.
            Always rendered independently of contentBackground. */}
        <div
          data-image-text-overlay-scrim=""
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            backgroundColor: scrimColor,
            opacity: effectiveScrimOpacity,
          }}
        />
      </div>
      {editor && showToolbar && <TextControlTableToolbar editor={editor} />}
    </Stack>
  );
};

ImageTextOverlay.displayName = "ImageTextOverlay";