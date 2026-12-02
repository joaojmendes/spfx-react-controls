import { useMemo } from 'react';
import { css, keyframes } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

const SPACING_MAP: Record<string, string> = {
  spacingHorizontalXS: tokens.spacingHorizontalXS,
  spacingHorizontalS: tokens.spacingHorizontalS,
  spacingHorizontalM: tokens.spacingHorizontalM,
  spacingHorizontalL: tokens.spacingHorizontalL,
  spacingHorizontalXL: tokens.spacingHorizontalXL,
  spacingHorizontalXXL: tokens.spacingHorizontalXXL,
};

const resolveGap = (gap: string): string => SPACING_MAP[gap] ?? gap;

export const useMarqueeStyles = (
  orientation: 'horizontal' | 'vertical',
  reverse: boolean,
  pauseOnHover: boolean,
  repeat: number,
  duration: number,
  gap: string,
  fadeEdges: boolean,
  fadeEdgeColor: string,
  fadeEdgeSize: string,
) => {
  const resolvedGap = resolveGap(gap);
  const isHorizontal = orientation === 'horizontal';

  const marqueeKf = useMemo(
    () =>
      keyframes({
        from: { transform: isHorizontal ? 'translateX(0)' : 'translateY(0)' },
        to: {
          transform: isHorizontal
            ? `translateX(calc(-100% / ${repeat} - ${resolvedGap} / ${repeat}))`
            : `translateY(calc(-100% / ${repeat} - ${resolvedGap} / ${repeat}))`,
        },
      }),
    [isHorizontal, repeat, resolvedGap],
  );

  const root = useMemo(
    () =>
      css({
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: isHorizontal ? 'row' : 'column',
        maxHeight: '100%',
        maxWidth: '100%',
        ...(fadeEdges && {
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            zIndex: 1,
            pointerEvents: 'none',
          },
          ...(isHorizontal
            ? {
                '&::before': {
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: fadeEdgeSize,
                  background: `linear-gradient(to right, ${fadeEdgeColor}, transparent)`,
                },
                '&::after': {
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: fadeEdgeSize,
                  background: `linear-gradient(to left, ${fadeEdgeColor}, transparent)`,
                },
              }
            : {
                '&::before': {
                  left: 0,
                  right: 0,
                  top: 0,
                  height: fadeEdgeSize,
                  background: `linear-gradient(to bottom, ${fadeEdgeColor}, transparent)`,
                },
                '&::after': {
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: fadeEdgeSize,
                  background: `linear-gradient(to top, ${fadeEdgeColor}, transparent)`,
                },
              }),
        }),
      }),
    [isHorizontal, fadeEdges, fadeEdgeColor, fadeEdgeSize],
  );

  const content = useMemo(
    () =>
      css({
        display: 'flex',
        flexDirection: isHorizontal ? 'row' : 'column',
        gap: resolvedGap,
        animation: `${marqueeKf} ${duration}ms linear infinite`,
        animationDirection: reverse ? 'reverse' : 'normal',
        ...(pauseOnHover && {
          [`*:hover > &`]: {
            animationPlayState: 'paused',
          },
        }),
      }),
    [isHorizontal, resolvedGap, marqueeKf, duration, reverse, pauseOnHover],
  );

  const group = useMemo(
    () =>
      css({
        display: 'flex',
        flexShrink: 0,
        flexDirection: isHorizontal ? 'row' : 'column',
        gap: resolvedGap,
      }),
    [isHorizontal, resolvedGap],
  );

  return { root, content, group };
};
