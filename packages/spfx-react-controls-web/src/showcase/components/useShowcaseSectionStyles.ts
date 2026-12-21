import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useShowcaseSectionStyles = () => {
  return useMemo(
    () => ({
      card: css({
        marginBottom: tokens.spacingVerticalXXL,
        boxShadow: tokens.shadow4,
        overflow: 'visible',
        // The scrolling <main> is a flex column: without this the Card
        // (which defaults to overflow hidden, so min-height resolves to
        // auto → 0) gets shrunk by flex instead of growing the scroll
        // area, clipping its content and making the page unreachable.
        flexShrink: 0,
      }),
      header: css({
        '@media (max-width: 767px)': {
          gridTemplateColumns: 'minmax(0, 1fr) !important',
          gridTemplateRows: 'auto auto auto',
          rowGap: tokens.spacingVerticalS,
          '& > .fui-CardHeader__header': {
            gridColumn: '1 !important',
            gridRow: '1 !important',
          },
          '& > .fui-CardHeader__description': {
            gridColumn: '1 !important',
            gridRow: '2 !important',
          },
          '& > .fui-CardHeader__action': {
            gridColumn: '1 !important',
            gridRow: '3 !important',
            justifySelf: 'stretch',
          },
        },
        '@media (max-width: 480px)': {
          gridTemplateRows: 'auto auto',
          '& > .fui-CardHeader__action': {
            gridRow: '2 !important',
          },
        },
      }),
      preview: css({
        boxSizing: 'border-box',
        maxWidth: '100%',
        minWidth: 0,
        padding: `0 ${tokens.spacingHorizontalXL} ${tokens.spacingVerticalXL}`,
      }),
      codeArea: css({
        boxSizing: 'border-box',
        maxWidth: '100%',
        minWidth: 0,
        padding: `0 ${tokens.spacingHorizontalXL} ${tokens.spacingVerticalXL}`,
      }),
      propsArea: css({
        boxSizing: 'border-box',
        maxWidth: '100%',
        minWidth: 0,
        padding: `0 ${tokens.spacingHorizontalXL} ${tokens.spacingVerticalXL}`,
      }),
      descriptionText: css({
        '@media (max-width: 480px)': {
          display: 'none !important',
        },
      }),
    }),
    []
  );
};
