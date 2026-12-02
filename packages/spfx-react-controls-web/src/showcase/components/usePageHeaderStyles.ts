import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const usePageHeaderStyles = () => {
  return useMemo(
    () => ({
      root: css({
        marginBottom: tokens.spacingVerticalXXL,
      }),
      description: css({
        maxWidth: '640px',
        lineHeight: '1.6',
      }),
    }),
    []
  );
};
