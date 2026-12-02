import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export type StepState = 'stepInactive' | 'stepProgress' | 'stepCompleted';

export interface IStepperStepStyleOptions {
  iconSize: number;
  state: StepState;
  color?: string;
  orientation: 'horizontal' | 'vertical';
  iconPosition: 'left' | 'right';
  allowClick: boolean;
  isLast: boolean;
  separatorActive: boolean;
}

export const useStepperStepStyles = (options: IStepperStepStyleOptions) => {
  const { iconSize, state, color, orientation, iconPosition, allowClick, isLast, separatorActive } = options;

  return useMemo(() => {
    const activeColor = color || tokens.colorBrandForeground1;
    const inactiveColor = tokens.colorNeutralStroke1;

    const step = css({
      cursor: allowClick ? 'pointer' : 'default',
      ...(orientation === 'horizontal' && {
        display: 'grid',
        gridTemplateColumns: isLast ? `${iconSize}px` : `${iconSize}px 1fr`,
        gridTemplateRows: 'auto auto',
        flex: isLast ? '0 0 auto' : '1 1 0',
      }),
      ...(orientation === 'vertical' && {
        display: 'flex',
        flexDirection: iconPosition === 'right' ? 'row-reverse' : 'row',
        gap: tokens.spacingHorizontalS,
        alignItems: 'flex-start',
      }),
      '&:focus-visible': {
        outline: `2px solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: 2,
        borderRadius: tokens.borderRadiusMedium,
      },
    });

    const stepHeader = css({
      ...(orientation === 'horizontal' && {
        display: 'contents',
      }),
      ...(orientation === 'vertical' && {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }),
    });

    const stepIcon = css({
      width: iconSize,
      height: iconSize,
      minWidth: iconSize,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: tokens.fontWeightBold as unknown as number,
      fontSize: iconSize * 0.36,
      boxSizing: 'border-box',
      flexShrink: 0,
      transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
      ...(orientation === 'horizontal' && {
        gridColumn: 1,
        gridRow: 1,
      }),
      ...(state === 'stepCompleted' && {
        backgroundColor: activeColor,
        border: `2px solid ${activeColor}`,
        color: tokens.colorNeutralForegroundOnBrand,
      }),
      ...(state === 'stepProgress' && {
        backgroundColor: tokens.colorNeutralBackground1,
        border: `2px solid ${activeColor}`,
        color: activeColor,
      }),
      ...(state === 'stepInactive' && {
        backgroundColor: tokens.colorNeutralBackground1,
        border: `2px solid ${inactiveColor}`,
        color: tokens.colorNeutralForeground3,
      }),
    });

    const separator = css({
      transition: 'background-color 150ms ease',
      backgroundColor: separatorActive ? activeColor : inactiveColor,
      ...(orientation === 'horizontal' && {
        gridColumn: 2,
        gridRow: 1,
        alignSelf: 'center',
        height: 2,
        marginInline: tokens.spacingHorizontalS,
      }),
      ...(orientation === 'vertical' && {
        flex: 1,
        width: 2,
        minHeight: tokens.spacingVerticalL,
        marginBlock: tokens.spacingVerticalXXS,
      }),
    });

    const stepBody = css({
      display: 'flex',
      flexDirection: 'column',
      ...(orientation === 'horizontal' && {
        gridColumn: 1,
        gridRow: 2,
        alignItems: 'center',
        justifySelf: 'center',
        width: 'max-content',
        textAlign: 'center' as const,
        whiteSpace: 'nowrap' as const,
        marginTop: tokens.spacingVerticalXS,
      }),
      ...(orientation === 'vertical' && {
        paddingTop: 2,
      }),
    });

    const stepLabel = css({
      lineHeight: 1.3,
    });

    const stepDescription = css({
      marginTop: tokens.spacingVerticalXXS,
    });

    return { step, stepHeader, stepIcon, separator, stepBody, stepLabel, stepDescription };
  }, [iconSize, state, color, orientation, iconPosition, allowClick, isLast, separatorActive]);
};
