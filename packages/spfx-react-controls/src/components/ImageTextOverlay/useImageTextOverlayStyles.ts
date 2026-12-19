import { useMemo } from 'react';
import { css } from '@emotion/css';
import type { CSSObject } from '@emotion/react';

interface ImageTextOverlayLayerOptions {
  placement: { horizontal: CSSObject['justifyContent']; vertical: CSSObject['alignItems'] };
}

export const useImageTextOverlayStyles = ({ placement }: ImageTextOverlayLayerOptions) =>
  useMemo(() => {
    const root = css({
      position: 'relative',
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
      overflow: 'visible',
    });

    // The frame grows with its content: the content layer is in normal flow
    // and only the image/scrim layers are absolutely positioned. minHeight
    // keeps the image geometry stable while the toolbar appears or disappears
    // (the toolbar lives above the frame, in normal flow).
    const frame = css({
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: placement.vertical,
      alignItems: placement.horizontal,
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
      overflow: 'hidden',
    } as CSSObject);

    const imageLayer = css({
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      minWidth: 0,
      minHeight: 0,
    });

    const contentLayer = css({
      position: 'relative',
      zIndex: 1,
      width: '100%',
      minWidth: 0,
      maxWidth: '100%',
      boxSizing: 'border-box',
    } as CSSObject);

    return { root, frame, imageLayer, contentLayer };
  }, [placement.vertical, placement.horizontal]);