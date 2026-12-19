import * as React from 'react';

/** Below this observed frame width the content spans the full frame. */
export const IMAGE_TEXT_OVERLAY_NARROW_THRESHOLD = 480;
/** Preferred content width on wide frames. */
export const IMAGE_TEXT_OVERLAY_DEFAULT_CONTENT_WIDTH = '65%';

export interface IUseImageTextOverlayContentWidthResult {
  /** Attaches the observer to the image frame element. */
  frameRef: React.Ref<HTMLDivElement>;
  /** Resolved CSS width for the content layer (undefined in free mode). */
  contentWidth?: string | number;
  /** Observed frame width in pixels (null until first measurement). */
  frameWidth: number | null;
  /** Observed frame height in pixels (null until first measurement). */
  frameHeight: number | null;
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
 * The frame is also measured on both axes (width and height in pixels) so
 * the optional free-layout mode of ImageTextOverlay can compute normalized
 * travel positions. Measurement never touches the TipTap editor, so the
 * editor instance survives every resize.
 */
export const useImageTextOverlayContentWidth = (
  contentWidth: string | number | undefined,
): IUseImageTextOverlayContentWidthResult => {
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const [frameSize, setFrameSize] = React.useState<{
    width: number | null;
    height: number | null;
  }>({ width: null, height: null });

  const measure = React.useCallback(() => {
    const element = frameRef.current;
    if (!element) return;
    const width = element.clientWidth;
    const height = element.clientHeight;
    setFrameSize((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height },
    );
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
    if (frameSize.width === null) return IMAGE_TEXT_OVERLAY_DEFAULT_CONTENT_WIDTH;
    return frameSize.width < IMAGE_TEXT_OVERLAY_NARROW_THRESHOLD
      ? '100%'
      : '65%';
  }, [contentWidth, frameSize.width]);

  return {
    frameRef,
    contentWidth: width,
    frameWidth: frameSize.width,
    frameHeight: frameSize.height,
  };
};
