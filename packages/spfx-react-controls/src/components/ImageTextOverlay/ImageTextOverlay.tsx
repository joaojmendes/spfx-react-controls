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

/** Parses a #rrggbb hex color into "r, g, b" channels. */
const parseHexChannels = (hex: string): string | null => {
  const value = hex.trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (!match) return null;
  const digits =
    match[1].length === 3
      ? match[1]
          .split("")
          .map((character) => character + character)
          .join("")
      : match[1];
  const r = Number.parseInt(digits.slice(0, 2), 16);
  const g = Number.parseInt(digits.slice(2, 4), 16);
  const b = Number.parseInt(digits.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

interface ScrimLayerState {
  backgroundColor: string;
}

/**
 * Resolves scrimColor + scrimOpacity into a single background color painted
 * exactly once. Hex colors merge the effective opacity into the alpha channel;
 * any other CSS color string (named, rgb(), rgba(), hsl(), var(), transparent)
 * is applied as-is, with an rgba() wrapper only when the color itself carries
 * no alpha information and a partial opacity is requested.
 */
const resolveScrim = (scrimColor: string, scrimOpacity: number): ScrimLayerState => {
  const opacity = Math.min(1, Math.max(0, scrimOpacity));
  if (opacity <= 0) return { backgroundColor: scrimColor };

  const channels = parseHexChannels(scrimColor);
  if (channels) return { backgroundColor: `rgba(${channels}, ${opacity})` };

  const hasAlphaSyntax =
    /^(rgba|hsla)\(/i.test(scrimColor.trim()) || /^transparent$/i.test(scrimColor.trim());
  if (hasAlphaSyntax) return { backgroundColor: scrimColor };

  const color = scrimColor.trim();
  if (/^#[0-9a-f]{4}$|^#[0-9a-f]{8}$/i.test(color))
    return { backgroundColor: color };
  if (/\d(\.\d+)?%$/i.test(color)) return { backgroundColor: scrimColor };

  return { backgroundColor: `rgba(0, 0, 0, ${opacity})` };
};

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
  const scrim = resolveScrim(scrimColor, scrimOpacity);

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
        {scrim.backgroundColor !== contentBackground && scrimOpacity > 0 && (
          <div
            data-image-text-overlay-scrim=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              pointerEvents: "none",
              backgroundColor: scrim.backgroundColor,
            }}
          />
        )}
      </div>
      {editor && showToolbar && <TextControlTableToolbar editor={editor} />}
    </Stack>
  );
};

ImageTextOverlay.displayName = "ImageTextOverlay";