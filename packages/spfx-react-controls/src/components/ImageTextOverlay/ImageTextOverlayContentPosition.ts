export type ImageTextOverlayContentPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export const IMAGE_TEXT_OVERLAY_CONTENT_POSITIONS: ReadonlyArray<ImageTextOverlayContentPosition> = [
  'top-left',
  'top-center',
  'top-right',
  'center-left',
  'center',
  'center-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

interface ImageTextOverlayPlacement {
  /** CSS flexbox cross-axis (horizontal) alignment for the content layer. */
  horizontal: 'flex-start' | 'center' | 'flex-end';
  /** CSS flexbox main-axis (vertical) alignment for the content layer. */
  vertical: 'flex-start' | 'center' | 'flex-end';
}

/**
 * Maps one of the nine content positions to flexbox alignment values used by
 * the ImageTextOverlay content layer. Vertical alignment only becomes visible
 * when the frame is taller than the content (image geometry height or
 * minHeight); the frame always grows with the content itself.
 */
export const resolveImageTextOverlayPlacement = (
  position: ImageTextOverlayContentPosition,
): ImageTextOverlayPlacement => {
  // 'center' (single word) is centered on both axes.
  if (position === 'center') {
    return { horizontal: 'center', vertical: 'center' };
  }
  const [vertical, horizon] = position.split('-');
  return {
    vertical:
      vertical === 'bottom' ? 'flex-end' : vertical === 'center' ? 'center' : 'flex-start',
    horizontal:
      horizon === 'right' ? 'flex-end' : horizon === 'center' ? 'center' : 'flex-start',
  };
};