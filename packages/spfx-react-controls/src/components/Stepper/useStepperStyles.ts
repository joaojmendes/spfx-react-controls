import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IStepperStyleOptions {
  orientation: 'horizontal' | 'vertical';
  iconSize: number;
  iconPosition: 'left' | 'right';
}

export const useStepperStyles = ({ orientation, iconSize, iconPosition }: IStepperStyleOptions) =>
  useMemo(() => {
    const root = css({
      display: 'flex',
      flexDirection: 'column',
    });

    const steps = css({
      display: 'flex',
      flexDirection: orientation === 'horizontal' ? 'row' : 'column',
      alignItems: orientation === 'horizontal' ? 'flex-start' : undefined,
      gap: 0,
    });

    const content = css({
      paddingTop: tokens.spacingVerticalL,
    });

    return { root, steps, content };
  }, [orientation, iconSize, iconPosition]);
