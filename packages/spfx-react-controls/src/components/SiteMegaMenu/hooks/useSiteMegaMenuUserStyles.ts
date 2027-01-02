/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

// "&&" wins over the styles of the Fluent UI components these classes are set on.
export const useSiteMegaMenuUserStyles = () => ({
  trigger: css({
    '&&': {
      flexShrink: 0,
      minWidth: 'auto',
      // The bar has no bottom padding.
      marginBottom: tokens.spacingVerticalXS,
      padding: 0,
      border: 'none',
    },
  }),
  surface: css({
    '&&': {
      width: 'min(90vw, 380px)',
      boxSizing: 'border-box',
      padding: 0,
      overflow: 'hidden',
    },
  }),
  details: css({
    minWidth: 0,
  }),
  switchAccount: css({
    '&&': {
      justifyContent: 'flex-start',
      padding: tokens.spacingHorizontalL,
      borderRadius: 0,
      fontWeight: tokens.fontWeightRegular,
      backgroundColor: tokens.colorNeutralBackground3,
    },
    '&&:hover': {
      backgroundColor: tokens.colorNeutralBackground3Hover,
    },
  }),
});
