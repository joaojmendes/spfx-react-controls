import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IUseImageTextOverlayFreeLayoutStylesOptions {
  /** True while a layout interaction is active — handles sit at full opacity. */
  interacting: boolean;
  /**
   * True on coarse-pointer (touch) devices: handles stay visible at rest so
   * they are discoverable without hover. Fine-pointer devices keep the
   * hover/focus reveal. Optional — defaults to false (fine pointer).
   */
  coarsePointer?: boolean;
  /**
   * True when the free-layout handles are an active affordance (free mode
   * being edited): handles stay fully visible at rest on every pointer type
   * so authors can discover the move/resize grips without hovering. Optional
   * — defaults to false (restrained hover/focus fade).
   */
  visible?: boolean;
}

const HANDLE_SIZE = 24;
const HANDLE_THICKNESS = 4;

/**
 * Styles for the ImageTextOverlay free-layout handles. Every design value
 * comes from the Fluent UI v9 `tokens` object exported by
 * @fluentui/react-components — raw CSS variable references are never used, so
 * light and dark themes both resolve correctly through the provider.
 */
export const useImageTextOverlayFreeLayoutStyles = ({
  interacting,
  coarsePointer = false,
  visible = false,
}: IUseImageTextOverlayFreeLayoutStylesOptions) =>
  useMemo(() => {
    // Shared look of the two edge resize handles: a slim vertical pill on
    // the block edge, with an ew-resize cursor and no text selection.
    const resizeBase = {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: HANDLE_SIZE,
      margin: 0,
      padding: 0,
      border: 'none',
      borderRadius: tokens.borderRadiusCircular,
      background: 'transparent',
      cursor: 'ew-resize',
      touchAction: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
      '&::after': {
        content: '""',
        display: 'block',
        width: HANDLE_SIZE - HANDLE_THICKNESS - 14,
        height: '40%',
        maxHeight: '4rem',
        minWidth: HANDLE_THICKNESS,
        borderRadius: tokens.borderRadiusCircular,
        backgroundColor: tokens.colorNeutralBackground1,
        boxShadow: tokens.shadow4,
      },
    } as const;

    // Both handles live fully inside the block: an out-of-edge transform
    // would inflate the frame's scroll overflow.
    const resizeHandleLeft = css({
      ...resizeBase,
      left: 0,
    });

    const resizeHandleRight = css({
      ...resizeBase,
      right: 0,
    });

    // Dedicated drag handle: a compact grab pill resting on the top edge of
    // the block, fully inside the frame so the frame's overflow never clips
    // its hit area.
    const dragHandle = css({
      position: 'absolute',
      top: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      height: HANDLE_SIZE,
      minWidth: 44,
      margin: 0,
      paddingTop: 0,
      paddingRight: tokens.spacingHorizontalM,
      paddingBottom: 0,
      paddingLeft: tokens.spacingHorizontalM,
      border: 'none',
      borderRadius: tokens.borderRadiusCircular,
      cursor: 'grab',
      touchAction: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
      color: tokens.colorNeutralForegroundStaticInverted,
      backgroundColor: tokens.colorNeutralBackground1,
      boxShadow: tokens.shadow8,
      '&:active': { cursor: 'grabbing' },
    });

    // Three dots communicate "grab and move" without an icon dependency.
    const dragHandleDots = css({
      display: 'inline-block',
      width: 3,
      height: 3,
      borderRadius: tokens.borderRadiusCircular,
      backgroundColor: tokens.colorNeutralForeground2,
      boxShadow: `6px 0 0 0 ${tokens.colorNeutralForeground2}, -6px 0 0 0 ${tokens.colorNeutralForeground2}`,
    });

    // Handle visibility: fully visible at rest while the handles are an
    // active affordance (`visible`) or on coarse-pointer (touch) devices —
    // hover does not exist there, so an opacity of 0 would make them
    // undiscoverable. Otherwise the restrained fade applies: visible while
    // interacting, hover/focus-revealed. Read-only frames render no handles
    // at all. The handles are small targets hugging the block edges (24px
    // wide, pointer-events limited to the element itself), so they never
    // intercept clicks meant for the rich-text editor even at narrow widths.
    const restOpacity = visible || interacting || coarsePointer ? 1 : 0;
    const handleInteraction = css({
      'opacity': restOpacity,
      'transition': 'opacity 120ms ease',
      '&:hover, &:focus-visible': { opacity: 1 },
      '&:focus-visible': {
        outline: `${tokens.strokeWidthThick}px solid ${tokens.colorBrandStroke1}`,
        outlineOffset: '2px',
      },
    });

    return {
      resizeHandleLeft: `${resizeHandleLeft} ${handleInteraction}`,
      resizeHandleRight: `${resizeHandleRight} ${handleInteraction}`,
      dragHandle: `${dragHandle} ${handleInteraction}`,
      dragHandleDots,
    };
  }, [coarsePointer, interacting, visible]);
