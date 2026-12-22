import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { CSSObject } from '@emotion/react';

interface ImageTextOverlayLayerOptions {
  placement: { horizontal: CSSObject['justifyContent']; vertical: CSSObject['justifyContent'] };
  /** Free layout mode positions the content block with an absolute layer. */
  free?: boolean;
}

export const useImageTextOverlayStyles = ({
  placement,
  free = false,
}: ImageTextOverlayLayerOptions) =>
  useMemo(() => {
    const root = css({
      position: 'relative',
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
      overflow: 'visible',
    });

    // Preset mode: the frame grows with its content — the content layer is in
    // normal flow and only the image/scrim layers are absolutely positioned.
    // minHeight keeps the image geometry stable while the toolbar appears or
    // disappears (the toolbar lives above the frame, in normal flow).
    //
    // Free mode: the content block leaves the normal flow, so the frame must
    // guarantee geometry on its own — minHeight is required and the block is
    // positioned through the transform layer.
    const frame: CSSObject = {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
      overflow: 'hidden',
    };
    if (!free) {
      frame.justifyContent = placement.vertical as CSSObject['justifyContent'];
      frame.alignItems = placement.horizontal as CSSObject['alignItems'];
    }

    const imageLayer = css({
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      minWidth: 0,
      minHeight: 0,
    });

    const contentLayer = css(
      free
        ? // Free mode: the block stays in normal flow (so the frame still
          // grows with the content's natural height and never clips) and is
          // displaced by a bounded transform. Transform avoids layout
          // feedback loops with the ResizeObserver during drags.
          {
            position: 'relative',
            zIndex: 1,
            minWidth: 0,
            maxWidth: '100%',
            boxSizing: 'border-box',
          }
        : // Preset mode: in normal flow so the frame grows with the content.
          {
            position: 'relative',
            zIndex: 1,
            width: '100%',
            minWidth: 0,
            maxWidth: '100%',
            boxSizing: 'border-box',
          },
    );

    // IC6 integrated content surface: when a footer is present this wrapper
    // owns the shared background and padding for the text surface and the
    // footer, so both paint as one block and follow the block geometry.
    const contentSurface = css({
      position: 'relative',
      zIndex: 1,
      width: '100%',
      minWidth: 0,
      maxWidth: '100%',
      boxSizing: 'border-box',
    });

    // Optional footer rendered inside the content surface, directly below the
    // rich text surface. It keeps the button group inside the content surface
    // width and inherits the block stacking (preset placement and free mode).
    const contentFooter = css({
      position: 'relative',
      zIndex: 1,
      width: '100%',
      minWidth: 0,
      maxWidth: '100%',
      boxSizing: 'border-box',
      // Breathing room between the rich text and the footer content inside
      // the shared IC6 surface, so buttons never sit flush against the text.
      marginTop: tokens.spacingVerticalM,
    });

    return {
      root,
      frame: css(frame as CSSObject),
      imageLayer,
      contentLayer,
      contentSurface,
      contentFooter,
    };
  }, [placement.vertical, placement.horizontal, free]);
