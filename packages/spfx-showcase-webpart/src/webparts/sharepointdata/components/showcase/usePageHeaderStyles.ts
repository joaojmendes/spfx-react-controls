import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IPageHeaderStyles {
  root: string;
  description: string;
}

export const usePageHeaderStyles = (): IPageHeaderStyles =>
  useMemo(
    () => ({
      root: css({
        marginBottom: tokens.spacingVerticalXXL,
      }),
      description: css({
        maxWidth: '640px',
        lineHeight: '1.6',
      }),
    }),
    [],
  );
