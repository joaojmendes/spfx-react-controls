import * as React from 'react';

/** Below this observed frame width the content spans the full frame. */
export const IMAGE_TEXT_OVERLAY_NARROW_THRESHOLD = 480;
/** Preferred content width on wide frames. */
export const IMAGE_TEXT_OVERLAY_DEFAULT_CONTENT_WIDTH = '65%';

interface UseImageTextOverlayContentWidthResult {
  /** Attaches the observer to the image frame element. */
  frameRef: React.Ref<HTMLDivElement>;
  /** Resolved CSS width for the content layer. */
  contentWidth?: string | number;
}

/**
 * Resolves the content layer width of ImageTextOverlay:
 * - an explicit `contentWidth` prop always wins;
 * - otherwise the width is 65% on frames at least 480px wide and 100% on
 *   narrower frames;
 * - the resolved value is always clamped to the available width with
 *   `maxWidth: 100%` on the content wrapper, so text can never overflow or
 *   clip horizontally.
 *
 * The frame width is measured on mount and re-measured through a
 * ResizeObserver (with a resize-event fallback for environments without it).
 * Measurement never touches the TipTap editor, so the editor instance
 * survives every resize.
 */
export const useImageTextOverlayContentWidth = (
  contentWidth: string | number | undefined,
): UseImageTextOverlayContentWidthResult => {
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const [frameWidth, setFrameWidth] = React.useState<number | null>(null);

  const measure = React.useCallback(() => {
    const element = frameRef.current;
    if (!element) return;
    const width = element.clientWidth;
    setFrameWidth((previous) => (previous === width ? previous : width));
  }, []);

  React.useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    if (frameRef.current) observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, [measure]);

  const width = React.useMemo(() => {
    if (contentWidth !== undefined) return contentWidth;
    if (frameWidth === null) return IMAGE_TEXT_OVERLAY_DEFAULT_CONTENT_WIDTH;
    return frameWidth < IMAGE_TEXT_OVERLAY_NARROW_THRESHOLD ? '100%' : '65%';
  }, [contentWidth, frameWidth]);

  return { frameRef, contentWidth: width };
};