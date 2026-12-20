/**
 * Serializable free-layout configuration for {@link ImageTextOverlay}.
 *
 * All values are normalized numbers the consumer owns and persists — the
 * control never writes back configuration storage of its own.
 *
 * Coordinate system (relative to the image frame, not the browser viewport):
 * - `x` is the fraction of the *available horizontal travel*. The available
 *   travel is `frame width - content width`, so `x: 0` pins the content to
 *   the left edge and `x: 1` pins it to the right edge.
 * - `y` is the fraction of the *available vertical travel* (`frame height -
 *   content height`). `y: 0` pins the content to the top edge, `y: 1` to the
 *   bottom edge. It has no visible effect while the frame hugs the content.
 * - `width` is a proportion (0–1) of the available frame width. `1` spans the
 *   full frame.
 */
export interface IImageTextOverlayFreeLayout {
  /** Horizontal position as a proportion of the available travel (0–1). */
  x: number;
  /** Vertical position as a proportion of the available travel (0–1). */
  y: number;
  /** Proportion of the available frame width spanned by the content (0–1). */
  width: number;
}