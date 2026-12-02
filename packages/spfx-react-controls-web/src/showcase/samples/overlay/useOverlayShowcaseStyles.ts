import { useMemo } from 'react';
import { css } from '@emotion/css';

export const useOverlayShowcaseStyles = () => {
  return useMemo(
    () => ({
      triggerRow: css({
        flexWrap: 'wrap',
      }),
      popupCard: css({
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.16)',
      }),
    }),
    []
  );
};
