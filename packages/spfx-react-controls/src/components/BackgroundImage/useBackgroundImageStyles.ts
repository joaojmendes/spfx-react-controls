import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type * as React from 'react';

const RADIUS_MAP: Record<string, string> = {
  none: '0',
  small: tokens.borderRadiusSmall,
  medium: tokens.borderRadiusMedium,
  large: tokens.borderRadiusLarge,
  xLarge: tokens.borderRadiusXLarge,
  circular: tokens.borderRadiusCircular,
};

export const useBackgroundImageStyles = (
  radius: string,
  opacity = 1,
  objectFit: React.CSSProperties['objectFit'] = 'cover',
  objectPosition: React.CSSProperties['objectPosition'] = 'center',
) => {
  return useMemo(() => {
    const resolvedRadius = RADIUS_MAP[radius] ?? radius;
    const resolvedOpacity = Math.min(1, Math.max(0, opacity));

    const root = css({
      position: 'relative',
      overflow: 'hidden',
      display: 'block',
      width: '100%',
      height: '100%',
      minWidth: 0,
      minHeight: 0,
      border: 0,
      textDecoration: 'none',
      borderRadius: resolvedRadius,
    });

    const img = css({
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit,
      objectPosition,
      opacity: resolvedOpacity,
      display: 'block',
      imageRendering: 'auto',
    });

    const content = css({
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      minWidth: 0,
      minHeight: 0,
      zIndex: 1,
    });

    return { root, img, content };
  }, [objectFit, objectPosition, opacity, radius]);
};
