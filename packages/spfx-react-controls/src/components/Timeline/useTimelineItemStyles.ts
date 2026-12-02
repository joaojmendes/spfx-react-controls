import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface ITimelineItemStyleOptions {
  bulletSize: number;
  lineWidth: number;
  align: 'left' | 'right';
  active: boolean;
  lineActive: boolean;
  isLast: boolean;
  isFirst: boolean;
  color?: string;
  lineVariant: string;
  bulletAppearance: 'filled' | 'outline';
  hasBulletContent: boolean;
}

export const useTimelineItemStyles = (options: ITimelineItemStyleOptions) => {
  const {
    bulletSize, lineWidth, align, active, lineActive,
    isLast, isFirst, color, lineVariant, bulletAppearance, hasBulletContent,
  } = options;

  return useMemo(() => {
    const offset = bulletSize / 2 + lineWidth / 2;
    const activeColor = color || tokens.colorBrandForeground1;
    const inactiveColor = tokens.colorNeutralStroke1;
    const shouldFillBullet = bulletAppearance === 'filled';

    const item = css({
      position: 'relative',
      color: tokens.colorNeutralForeground1,
      ...(!isFirst && { marginTop: tokens.spacingVerticalXL }),
      ...(!isLast && {
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: `calc(${tokens.spacingVerticalXL} * -1)`,
          pointerEvents: 'none',
          borderInlineStart: `${lineWidth}px ${lineVariant} ${lineActive ? activeColor : inactiveColor}`,
          ...(align === 'left' && { insetInlineStart: -lineWidth, insetInlineEnd: 'auto' }),
          ...(align === 'right' && { insetInlineStart: 'auto', insetInlineEnd: -lineWidth }),
        },
      }),
    });

    const bullet = css({
      width: bulletSize,
      height: bulletSize,
      borderRadius: '50%',
      border: `${lineWidth}px solid ${active ? activeColor : inactiveColor}`,
      backgroundColor: shouldFillBullet
        ? active
          ? hasBulletContent ? activeColor : tokens.colorNeutralBackground1
          : hasBulletContent ? tokens.colorNeutralStroke2 : tokens.colorNeutralBackground1
        : tokens.colorNeutralBackground1,
      position: 'absolute',
      top: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: shouldFillBullet && active ? tokens.colorNeutralForegroundOnBrand : active ? activeColor : tokens.colorNeutralForeground2,
      boxSizing: 'border-box',
      ...(align === 'left' && { insetInlineStart: -(bulletSize / 2 + lineWidth / 2) }),
      ...(align === 'right' && { insetInlineEnd: -(bulletSize / 2 + lineWidth / 2) }),
    });

    const body = css({
      ...(align === 'left' && { paddingInlineStart: offset + 8, textAlign: 'left' as const }),
      ...(align === 'right' && { paddingInlineEnd: offset + 8, textAlign: 'right' as const }),
    });

    const title = css({
      lineHeight: '1 !important',
      marginBottom: tokens.spacingVerticalXXS,
      '& span': { lineHeight: '1 !important' },
    });

    return { item, bullet, body, title };
  }, [bulletSize, lineWidth, align, active, lineActive, isLast, isFirst, color, lineVariant, bulletAppearance, hasBulletContent]);
};
