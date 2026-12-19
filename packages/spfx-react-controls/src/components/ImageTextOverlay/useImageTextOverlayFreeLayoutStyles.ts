import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IUseImageTextOverlayFreeLayoutStylesOptions {
  /** Visible at full opacity only while an interaction is active. */
  interacting: boolean;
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

    // Handles fade in while the control is being edited and are driven by
    // hover/focus otherwise; read-only frames render no handles at all.
    const handleInteraction = css({
      'opacity': interacting ? 1 : 0,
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
  }, [interacting]);
