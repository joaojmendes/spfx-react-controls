import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

/** Smallest width, as a proportion of the frame, a layout can settle on. */
export const IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH = 0.1;
/**
 * Smallest width, in pixels, a POINTER resize interaction can settle on.
 * The keyboard path never uses a pixel floor — it works purely in normalized
 * units, so no pixel minimum can leak into a 1-unit keyboard frame.
 */
const MIN_POINTER_RESIZE_WIDTH_PX = 24;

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

/**
 * Available travel of each axis in pixels (never negative) and the pointer
 * resize floor in pixels.
 */
export const resolveFreeLayoutTravel = (
  dimensions: IFreeLayoutDimensions,
): { travelX: number; travelY: number; minPointerResizeWidthPx: number } => ({
  travelX: Math.max(0, dimensions.frameWidth - dimensions.contentWidth),
  travelY: Math.max(0, dimensions.frameHeight - dimensions.contentHeight),
  minPointerResizeWidthPx: Math.min(
    Math.max(0, dimensions.frameWidth),
    Math.max(MIN_POINTER_RESIZE_WIDTH_PX, IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH * dimensions.frameWidth),
  ),
});

/**
 * Side of a resize handle. `'left'` grabs the LEFT edge — dragging it left
 * (negative travel) grows the width. `'right'` grabs the RIGHT edge —
 * dragging it right (positive travel) grows the width. In both cases the
 * opposite edge keeps its position.
 */
export type ImageTextOverlayFreeResizeSide = 'left' | 'right';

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
 * constraints — the content can never cross a frame edge. Axes whose travel
 * is fully consumed keep their normalized coordinate unchanged (no divide by
 * zero, no silent pin to 0).
 */
export const computeDraggedFreeLayout = (
  start: IFreeLayoutDragStart,
  delta: { dx: number; dy: number },
): IImageTextOverlayFreeLayout => {
  const { travelX, travelY } = resolveFreeLayoutTravel(start.dimensions);
  const normalized = normalizeFreeLayout(start.layout);
  const nextLeft = start.startLeft + finiteOr(delta.dx, 0);
  const nextTop = start.startTop + finiteOr(delta.dy, 0);
  return {
    x: travelX > 0 ? Math.min(1, Math.max(0, nextLeft / travelX)) : normalized.x,
    y: travelY > 0 ? Math.min(1, Math.max(0, nextTop / travelY)) : normalized.y,
    width: normalized.width,
  };
};

/**
 * One edge-based resize calculation shared by the pointer and keyboard
 * paths. Edges in the [0, 1] unit interval:
 *
 *     L = x · (1 − width)      R = L + width
 *
 * - **Right handle** preserves L. Its width ceiling is the frame boundary
 *   `R = 1`, i.e. `maxWidth = 1 − L` — the block can never grow past the
 *   right edge at any position.
 * - **Left handle** preserves R. Its width ceiling is `maxWidth = R`.
 * - Both handles floor at `minWidth`.
 *
 * The resulting normalized `x` recomputes from the anchored geometry:
 * `x = L / (1 − width)`, so the opposite edge stays exactly where it was —
 * including when the width clamps at a boundary.
 */
const computeAnchoredResize = (
  layout: IImageTextOverlayFreeLayout,
  side: ImageTextOverlayFreeResizeSide,
  widthDelta: number,
  minWidth: number,
): IImageTextOverlayFreeLayout => {
  const normalized = normalizeFreeLayout(layout);
  const left = normalized.x * (1 - normalized.width);
  const right = left + normalized.width;
  const maxWidth = side === 'right' ? 1 - left : right;
  // The floor never exceeds the handle's boundary maximum.
  const floor = Math.min(
    Number.isFinite(minWidth) ? Math.max(0, minWidth) : IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
    maxWidth,
  );
  const nextWidth = Math.min(
    maxWidth,
    Math.max(floor, normalized.width + finiteOr(widthDelta, 0)),
  );
  const nextLeft =
    side === 'right' ? left : Math.max(0, right - nextWidth);
  const travel = 1 - nextWidth;
  return {
    // A zero-travel axis keeps its normalized coordinate rather than
    // collapsing to 0 or 1.
    x: travel > 0 ? nextLeft / travel : normalized.x,
    y: normalized.y,
    width: nextWidth,
  };
};

export interface IFreeLayoutPointerResizeStart {
  /** Layout captured when the resize started. */
  layout: IImageTextOverlayFreeLayout;
  /** Side of the grabbed handle. */
  side: ImageTextOverlayFreeResizeSide;
  /** Frame width in pixels. */
  frameWidth: number;
}

/**
 * Maps pointer travel on a resize handle to the next layout. Pixel deltas
 * convert to normalized width deltas (`dx / frameWidth`) and then run
 * through the shared edge-based calculation, so the opposite edge and the
 * frame boundary behave identically to the keyboard path. The block width
 * comes from the captured layout — not from the measured box — so the
 * calculation stays exactly anchored even before the first measurement
 * lands.
 */
export const computePointerResizedFreeLayout = (
  start: IFreeLayoutPointerResizeStart,
  delta: { dx: number },
): IImageTextOverlayFreeLayout => {
  const frameWidth = Math.max(0, start.frameWidth);
  if (frameWidth <= 0) return normalizeFreeLayout(start.layout);
  const normalizedStart = normalizeFreeLayout(start.layout);

  const { minPointerResizeWidthPx } = resolveFreeLayoutTravel({
    frameWidth,
    frameHeight: 0,
    contentWidth: normalizedStart.width * frameWidth,
    contentHeight: 0,
  });

  // Grabbed-edge travel: dragging the left handle LEFT (dx < 0) grows the
  // width; dragging the right handle RIGHT (dx > 0) grows it.
  const grabbedTravel =
    (start.side === 'left' ? -1 : 1) * finiteOr(delta.dx, 0);

  return computeAnchoredResize(
    normalizedStart,
    start.side,
    grabbedTravel / frameWidth,
    minPointerResizeWidthPx / frameWidth,
  );
};

/**
 * Maps keyboard travel to the next layout in NORMALIZED space only — steps
 * are exact proportions (0.5 + one ArrowRight on the right handle = 0.505)
 * and no pixel minimum participates. Runs through the same edge-based
 * calculation as the pointer path, so the opposite edge is preserved at
 * frame boundaries too. Grabbed-side semantics match: ArrowLeft on the left
 * handle grows, ArrowRight on the right handle grows.
 */
export const computeKeyboardResizedFreeLayout = (
  current: IImageTextOverlayFreeLayout,
  side: ImageTextOverlayFreeResizeSide,
  /**
   * Raw arrow-key travel, mirroring the pointer convention: on the left
   * handle a negative delta (ArrowLeft) grows the width, on the right
   * handle a positive delta (ArrowRight) grows it. The caller must NOT
   * pre-invert per side.
   */
  delta: { dx: number },
): IImageTextOverlayFreeLayout =>
  computeAnchoredResize(
    current,
    side,
    (side === 'left' ? -1 : 1) * finiteOr(delta.dx, 0),
    IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
  );

/** Keyboard travel for a single arrow press in normalized units. */
export const IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP = 0.005;
/** Keyboard travel for PageUp / PageDown in normalized units. */
export const IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_PAGE_STEP = 0.05;
