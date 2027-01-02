import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the FlexibleLayout canvas (read mode + edit-mode
 * chrome). All colors/spacing come from the imported Fluent UI tokens
 * object (never direct CSS variables).
 */
export const useFlexibleLayoutStyles = (): {
  canvas: (opts: { columns: number; rowHeight: number; rowGap: number; columnGap: number }) => string;
  item: (opts: { x: number; y: number; width: number; height: number }) => string;
  /** Selection border shown around the active item while editing. */
  itemSelected: string;
  /** Gesture preview of the candidate geometry (valid drop). */
  itemPreview: string;
  /** Gesture preview of an invalid candidate (would overlap / be out of bounds). */
  itemPreviewInvalid: string;
  /** Dashed drop-location ghost rendered inside the dragged item. */
  previewGhost: string;
  previewGhostValid: string;
  previewGhostInvalid: string;
  content: string;
  /** Reduced-motion guard applied to the canvas (disables inner transitions). */
  reducedMotion: string;
  /** Applied to the canvas while a drag/resize gesture is in flight. */
  dragging: string;
  /** Shared surface for the floating gesture handles. */
  handleSlot: string;
  handleSlotDrag: string;
  handleSlotRight: string;
  handleSlotBottom: string;
  handleSlotBottomRight: string;
  dragHandleButton: string;
  resizeHandleButton: string;
  /** Overlay slot for per-item action chrome while editing. */
  actions: string;
  /** Visually hidden live region for gesture announcements. */
  liveRegion: string;
} => ({
  canvas: ({ columns, rowHeight, rowGap, columnGap }) =>
    css({
      display: "grid",
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      gridAutoRows: `${rowHeight}px`,
      rowGap: `${rowGap}px`,
      columnGap: `${columnGap}px`,
      position: "relative",
      width: "100%",
    }),
  /**
   * Logical (inline-axis) placement. CSS Grid honours the container
   * `direction`, so the same x coordinate renders from the inline start in
   * both LTR and RTL canvases; gesture math mirrors the direction.
   */
  item: ({ x, y, width, height }) =>
    css({
      gridColumn: `${x + 1} / span ${width}`,
      gridRow: `${y + 1} / span ${height}`,
      minWidth: 0,
      minHeight: 0,
      position: "relative",
    }),
  /**
   * Reduced-motion guard: Fluent controls animate hover/appearance changes;
   * users who opt out get instant chrome instead.
   */
  reducedMotion: css({
    "@media (prefers-reduced-motion: reduce)": {
      "*": {
        transition: "none",
        animation: "none",
      },
    },
  }),
  /**
   * Suppresses native text selection while dragging from a handle so the
   * pointer sweep does not highlight widget content.
   */
  dragging: css({
    userSelect: "none",
  }),
  itemSelected: css({
    // Keeps the outline above the neighbours when the gap is small.
    zIndex: 1,
    outline: `2px solid ${tokens.colorBrandStroke2}`,
    outlineOffset: "2px",
    borderRadius: tokens.borderRadiusSmall,
    // In forced-colors mode the system palette replaces token colors; pin the
    // selection outline to the Highlight system color so it stays visible.
    "@media (forced-colors: active)": {
      outlineColor: "Highlight",
    },
  }),
  itemPreview: css({
    outline: `2px solid ${tokens.colorBrandStroke2}`,
    outlineOffset: "2px",
    borderRadius: tokens.borderRadiusSmall,
    boxShadow: tokens.shadow4,
    "@media (forced-colors: active)": {
      outlineColor: "Highlight",
      // Shadows do not render under forced colors; the outline is the cue.
      boxShadow: "none",
    },
  }),
  itemPreviewInvalid: css({
    outline: `2px solid ${tokens.colorStatusDangerBorderActive}`,
    outlineOffset: "2px",
    borderRadius: tokens.borderRadiusSmall,
    "@media (forced-colors: active)": {
      // Distinguish valid/invalid previews with a pattern, not only color,
      // because the forced palette may render both strokes alike.
      outlineStyle: "dashed",
    },
  }),
  previewGhost: css({
    position: "absolute",
    zIndex: 3,
    pointerEvents: "none",
    borderRadius: tokens.borderRadiusSmall,
    borderStyle: "dashed",
    borderWidth: "2px",
  }),
  previewGhostValid: css({
    borderColor: tokens.colorBrandStroke2,
  }),
  previewGhostInvalid: css({
    borderColor: tokens.colorStatusDangerBorderActive,
  }),
  content: css({
    width: "100%",
    height: "100%",
    minWidth: 0,
    minHeight: 0,
    overflow: "auto",
  }),
  // Handles use logical inset properties so they mirror in RTL containers.
  // `touchAction: none` keeps touch drags from scrolling the page.
  handleSlot: css({
    position: "absolute",
    zIndex: 2,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusCircular,
    boxShadow: tokens.shadow4,
    lineHeight: 0,
    touchAction: "none",
    "@media (forced-colors: active)": {
      // The 1px border already carries visibility under forced colors.
      boxShadow: "none",
    },
  }),
  handleSlotDrag: css({
    top: "-12px",
    insetInlineStart: "-12px",
    cursor: "grab",
  }),
  handleSlotRight: css({
    top: "50%",
    insetInlineEnd: "-12px",
    transform: "translateY(-50%)",
    cursor: "ew-resize",
  }),
  handleSlotBottom: css({
    bottom: "-12px",
    insetInlineStart: "50%",
    transform: "translateX(-50%)",
    cursor: "ns-resize",
  }),
  handleSlotBottomRight: css({
    insetInlineEnd: "-12px",
    bottom: "-12px",
    cursor: "nwse-resize",
  }),
  dragHandleButton: css({
    width: "24px",
    height: "24px",
    padding: "0",
    minWidth: "24px",
    minHeight: "24px",
  }),
  resizeHandleButton: css({
    width: "24px",
    height: "24px",
    padding: "0",
    minWidth: "24px",
    minHeight: "24px",
  }),
  actions: css({
    position: "absolute",
    top: 0,
    insetInlineEnd: 0,
    zIndex: 1,
    display: "flex",
    gap: tokens.spacingHorizontalXXS,
    padding: tokens.spacingVerticalXXS,
    background: tokens.colorNeutralBackground1,
    borderEndStartRadius: tokens.borderRadiusSmall,
  }),
  liveRegion: css({
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: 0,
  }),
});