import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

/** Smallest width, as a proportion of the frame, a layout can settle on. */
export const IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH = 0.1;
/** Smallest width, in pixels, a resize interaction can settle on. */
const MIN_RESIZE_WIDTH_PX = 24;

/** Clamps a number to [0, 1], falling back to a default for non-finite input. */
export const clampNormalized01 = (value: number, fallback: number): number =>
  Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;

const finiteOr = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/**
 * Coerces an untrusted free-layout configuration into a valid layout: every
 * axis is clamped to [0, 1] (non-finite values fall back to the given
 * defaults) and `width` is additionally floored at
 * {@link IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH} so the handles stay reachable.
 */
export const normalizeFreeLayout = (
  candidate: IImageTextOverlayFreeLayout | undefined | null,
  fallback: IImageTextOverlayFreeLayout = { x: 0, y: 0, width: 1 },
): IImageTextOverlayFreeLayout => ({
  x: clampNormalized01(finiteOr(candidate?.x, fallback.x), clampNormalized01(fallback.x, 0)),
  y: clampNormalized01(finiteOr(candidate?.y, fallback.y), clampNormalized01(fallback.y, 0)),
  width: Math.max(
    IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
    clampNormalized01(finiteOr(candidate?.width, fallback.width), clampNormalized01(fallback.width, 1)),
  ),
});

/**
 * Compares two layouts with an epsilon so sub-pixel differences (e.g.
 * intermediate pointer positions) do not count as changes.
 */
export const isSameFreeLayout = (
  a: IImageTextOverlayFreeLayout,
  b: IImageTextOverlayFreeLayout,
): boolean =>
  Math.abs(a.x - b.x) < 1e-4 &&
  Math.abs(a.y - b.y) < 1e-4 &&
  Math.abs(a.width - b.width) < 1e-4;

export interface IFreeLayoutDimensions {
  /** Actual frame width in pixels. */
  frameWidth: number;
  /** Actual frame height in pixels. */
  frameHeight: number;
  /** Actual content block width in pixels. */
  contentWidth: number;
  /** Actual content block height in pixels. */
  contentHeight: number;
}

/** Available travel of each axis in pixels — never negative. */
export const resolveFreeLayoutTravel = (
  dimensions: IFreeLayoutDimensions,
): { travelX: number; travelY: number; minWidthPx: number } => ({
  travelX: Math.max(0, dimensions.frameWidth - dimensions.contentWidth),
  travelY: Math.max(0, dimensions.frameHeight - dimensions.contentHeight),
  minWidthPx: Math.min(
    Math.max(0, dimensions.frameWidth),
    Math.max(MIN_RESIZE_WIDTH_PX, IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH * dimensions.frameWidth),
  ),
});

export interface IFreeLayoutDragStart {
  /** Layout captured when the drag started. */
  layout: IImageTextOverlayFreeLayout;
  /** Content left pixel offset captured when the drag started. */
  startLeft: number;
  /** Content top pixel offset captured when the drag started. */
  startTop: number;
  /** Dimensions measured when the drag started. */
  dimensions: IFreeLayoutDimensions;
}

/**
 * Maps pointer travel to the next layout during a drag. The content continues
 * from its captured pixel offset, and the [0, 1] clamp enforces the boundary
 * constraints — the content can never cross a frame edge.
 */
export const computeDraggedFreeLayout = (
  start: IFreeLayoutDragStart,
  delta: { dx: number; dy: number },
): IImageTextOverlayFreeLayout => {
  const { travelX, travelY } = resolveFreeLayoutTravel(start.dimensions);
  const nextLeft = start.startLeft + finiteOr(delta.dx, 0);
  const nextTop = start.startTop + finiteOr(delta.dy, 0);
  return {
    x: travelX > 0 ? Math.min(1, Math.max(0, nextLeft / travelX)) : 0,
    y: travelY > 0 ? Math.min(1, Math.max(0, nextTop / travelY)) : 0,
    width: normalizeFreeLayout(start.layout).width,
  };
};

export interface IFreeLayoutResizeStart {
  /** Layout captured when the resize started. */
  layout: IImageTextOverlayFreeLayout;
  /** Side of the grabbed handle — the opposite edge stays anchored. */
  side: 'left' | 'right';
  /** Content left pixel offset when the resize started. */
  startLeft: number;
  /** Frame width in pixels. */
  frameWidth: number;
  /** Content block width in pixels when the resize started. */
  startContentWidth: number;
}

/**
 * Maps resize-handle travel to the next layout. The edge opposite to the
 * grabbed handle keeps its pixel position, so dragging the right handle
 * grows the block around a fixed left edge and dragging the left handle
 * moves that edge while the right edge stays put.
 */
export const computeResizedFreeLayout = (
  start: IFreeLayoutResizeStart,
  delta: { dx: number },
): IImageTextOverlayFreeLayout => {
  const frameWidth = Math.max(0, start.frameWidth);
  const { minWidthPx } = resolveFreeLayoutTravel({
    frameWidth,
    frameHeight: 0,
    contentWidth: start.startContentWidth,
    contentHeight: 0,
  });
  const travelPx = finiteOr(delta.dx, 0);

  const nextWidthPx = Math.min(
    frameWidth,
    Math.max(minWidthPx, start.startContentWidth + travelPx),
  );
  // The anchored (opposite) edge never moves; the grabbed edge absorbs the
  // clamped change.
  const nextLeftPx =
    start.side === 'right'
      ? start.startLeft
      : start.startLeft + (start.startContentWidth - nextWidthPx);
  const travelX = Math.max(0, frameWidth - nextWidthPx);

  return {
    x: travelX > 0 ? Math.min(1, Math.max(0, nextLeftPx / travelX)) : 0,
    y: normalizeFreeLayout(start.layout).y,
    width: frameWidth > 0 ? nextWidthPx / frameWidth : normalizeFreeLayout(start.layout).width,
  };
};
