import { useMemo } from 'react';
import { css } from '@emotion/css';

export const useInlineSVGStyles = () =>
  useMemo(() => {
    const root = css({
      display: 'inline-flex',
      lineHeight: 0,
      '& svg': {
        display: 'block',
      },
    });

    return { root };
  }, []);
