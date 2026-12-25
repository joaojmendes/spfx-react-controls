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
import {
  useImageTextOverlayFreeLayout,
} from "./useImageTextOverlayFreeLayout";
import { useImageTextOverlayFreeLayoutStyles } from "./useImageTextOverlayFreeLayoutStyles";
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
 * Coarse-pointer (touch) devices get freely visible handles: they have no
 * hover state, so an opacity-0 resting handle would be undiscoverable.
 * SSR-safe — falls back to fine-pointer behavior when media queries are
 * unavailable.
 */
const useCoarsePointerMedia = (): boolean => {
  const [coarse, setCoarse] = React.useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(pointer: coarse)").matches;
  });
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const query = window.matchMedia("(pointer: coarse)");
    const update = (): void => setCoarse(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return coarse;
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
  footer,
  freeLayout,
  defaultFreeLayout,
  onFreeLayoutChange,
  onFocus,
  onBlur,
  className,
  style,
}) {
  // Free mode is enabled when the consumer supplies (controlled or default)
  // a free-layout configuration; otherwise the Phase I1 preset behavior —
  // nine content positions and the contentWidth rules — is preserved.
  const isFreeMode =
    freeLayout !== undefined || defaultFreeLayout !== undefined;
  const placement = resolveImageTextOverlayPlacement(contentPosition);
  const styles = useImageTextOverlayStyles({ placement, free: isFreeMode });
  const strings = useTextControlStrings();
  const { frameRef, contentWidth: resolvedContentWidth, frameWidth, frameHeight } =
    useImageTextOverlayContentWidth(contentWidth);
  const free = useImageTextOverlayFreeLayout({
    freeLayout,
    defaultFreeLayout,
    onFreeLayoutChange,
    enabled: isFreeMode && editable,
  });
  const coarsePointer = useCoarsePointerMedia();
  const freeStyles = useImageTextOverlayFreeLayoutStyles({
    interacting: isFreeMode && editable && free.isInteracting,
    coarsePointer: isFreeMode && editable && coarsePointer,
    // While free mode is being edited the handles are the only discoverable
    // move/resize affordance, so they stay fully visible at rest instead of
    // fading in on hover.
    visible: isFreeMode && editable,
  });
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

  // Free mode geometry: x/width map onto the horizontal travel (frame
  // width minus the resolved block width) and y onto the vertical travel
  // (frame height minus the natural content height). Both are bounded, so
  // the block can never leave the frame and nothing is clipped. Persisted
  // values stay normalized — a container resize only changes the pixel
  // translation, never the layout configuration.
  const freeBlockWidthPx =
    isFreeMode && frameWidth !== null
      ? free.layout.width * frameWidth
      : undefined;
  const freeTravelX =
    isFreeMode && freeBlockWidthPx !== undefined
      ? Math.max(0, frameWidth! - freeBlockWidthPx)
      : 0;
  const freeTravelY =
    isFreeMode && free.contentSize && frameHeight !== null
      ? Math.max(0, frameHeight - free.contentSize.height)
      : 0;
  const freeTranslate = isFreeMode
    ? `translate(${(free.layout.x * freeTravelX).toFixed(2)}px, ${(
        free.layout.y * freeTravelY
      ).toFixed(2)}px)`
    : undefined;

  const contentBlock = (
    <div
      className={styles.contentLayer}
      ref={isFreeMode ? free.contentRef : undefined}
      data-image-text-overlay-content-layer=""
      {...(isFreeMode
        ? { "data-image-text-overlay-free-block": "" }
        : {})}
      style={{
        width: isFreeMode
          ? `${(free.layout.width * 100).toFixed(4)}%`
          : contentWidth === undefined
            ? resolvedContentWidth
            : contentWidth,
        maxWidth: "100%",
        ...(isFreeMode
          ? { transform: freeTranslate, willChange: "transform" }
          : {}),
      }}
    >
      {isFreeMode && editable && (
        <>
          <button
            type="button"
            aria-label={strings.moveOverlayContent}
            data-image-text-overlay-free-handle="drag"
            className={freeStyles.dragHandle}
            onPointerDown={free.onHandlePointerDown("drag")}
            onKeyDown={free.onHandleKeyDown("drag")}
            onBlur={free.onHandleBlur}
          >
            <span
              aria-hidden="true"
              className={freeStyles.dragHandleDots}
            />
          </button>
          <button
            type="button"
            aria-label={strings.resizeOverlayLeft}
            data-image-text-overlay-free-handle="resize-left"
            className={freeStyles.resizeHandleLeft}
            onPointerDown={free.onHandlePointerDown("resize-left")}
            onKeyDown={free.onHandleKeyDown("resize-left")}
            onBlur={free.onHandleBlur}
          />
          <button
            type="button"
            aria-label={strings.resizeOverlayRight}
            data-image-text-overlay-free-handle="resize-right"
            className={freeStyles.resizeHandleRight}
            onPointerDown={free.onHandlePointerDown("resize-right")}
            onKeyDown={free.onHandleKeyDown("resize-right")}
            onBlur={free.onHandleBlur}
          />
        </>
      )}
      {footer ? (
        // IC6 integrated content surface: with a footer present the text
        // surface and the footer share one painted block — the wrapper owns
        // the background and padding, the rich text surface becomes
        // transparent and un-padded, so both move, resize and adapt to the
        // block width together. Without a footer the surface keeps rendering
        // background and padding directly (byte-identical legacy path).
        <div
          className={styles.contentSurface}
          data-image-text-overlay-content-surface=""
          style={{
            backgroundColor: contentBackground,
            padding:
              typeof contentPadding === "number"
                ? `${contentPadding}px`
                : contentPadding,
          }}
        >
          <TextControlContent
            editor={editor}
            editable={editable}
            appearance="overlay"
            placeholder={placeholder}
            contentColor={contentColor}
            fontFamily={fontFamily}
            padding={0}
            style={(editor && editable && toolbar?.enabled === false) ? {} : undefined}
          />
          <div
            className={styles.contentFooter}
            data-image-text-overlay-content-footer=""
          >
            {footer}
          </div>
        </div>
      ) : (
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
      )}
    </div>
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
          // Preset alignment stays on inline styles in preset mode (the
          // public Phase I1 contract). In free mode the block is displaced
          // itself, so alignment must not influence it — flex-start keeps
          // the transform origin deterministic at the frame's top-left.
          justifyContent: isFreeMode ? "flex-start" : placement.vertical,
          alignItems: isFreeMode ? "flex-start" : placement.horizontal,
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
        {contentBlock}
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