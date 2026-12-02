import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { BlockquoteColor } from './IBlockquoteProps';

const RADIUS_MAP: Record<string, string> = {
  small: tokens.borderRadiusSmall,
  medium: tokens.borderRadiusMedium,
  large: tokens.borderRadiusLarge,
  xLarge: tokens.borderRadiusXLarge,
};

const COLOR_MAP: Record<BlockquoteColor, { border: string; bg: string }> = {
  brand: { border: tokens.colorBrandStroke1, bg: tokens.colorBrandBackground2 },
  subtle: { border: tokens.colorNeutralStroke1, bg: tokens.colorNeutralBackground3 },
  success: { border: tokens.colorPaletteGreenBorder2, bg: tokens.colorPaletteGreenBackground2 },
  warning: { border: tokens.colorPaletteYellowBorder2, bg: tokens.colorPaletteYellowBackground2 },
  danger: { border: tokens.colorPaletteRedBorder2, bg: tokens.colorPaletteRedBackground2 },
  info: { border: tokens.colorPaletteBlueBorderActive, bg: tokens.colorPaletteBlueBackground2 },
};

const resolveColor = (color: string): { border: string; bg: string } =>
  COLOR_MAP[color as BlockquoteColor] ?? { border: color, bg: 'transparent' };

const resolveRadius = (radius: string): string =>
  RADIUS_MAP[radius] ?? radius;

export const useBlockquoteStyles = (
  color: string,
  radius: string,
  iconSize: number,
) => {
  const { border, bg } = resolveColor(color);
  const borderRadius = resolveRadius(radius);
  const iconOffset = iconSize / -2;

  const root = useMemo(
    () =>
      css({
        position: 'relative',
        margin: 0,
        borderInlineStart: `3px solid ${border}`,
        borderStartEndRadius: borderRadius,
        borderEndEndRadius: borderRadius,
        backgroundColor: bg,
        padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalXXL}`,
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase300,
        lineHeight: tokens.lineHeightBase300,
        color: tokens.colorNeutralForeground1,
      }),
    [border, borderRadius, bg],
  );

  const icon = useMemo(
    () =>
      css({
        position: 'absolute',
        color: border,
        backgroundColor: tokens.colorNeutralBackground1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        top: iconOffset,
        insetInlineStart: iconOffset,
        width: iconSize,
        height: iconSize,
        borderRadius: '50%',
      }),
    [border, iconOffset, iconSize],
  );

  const cite = useMemo(
    () =>
      css({
        display: 'block',
        marginTop: tokens.spacingVerticalM,
        opacity: 0.6,
        fontSize: tokens.fontSizeBase200,
        lineHeight: tokens.lineHeightBase200,
        fontStyle: 'normal',
      }),
    [],
  );

  return { root, icon, cite };
};
