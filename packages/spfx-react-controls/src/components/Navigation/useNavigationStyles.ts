import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

/**
 * Optional style helpers for Navigation consumers.
 * The Navigation component itself uses **zero** custom CSS overrides —
 * all styling comes from native FluentUI 9 Nav / NavDrawer components.
 */
export interface INavigationStyles {
  /** Utility class that sets width: 100%. */
  root: string;
  /** Section-header style (uppercase, small, muted). */
  sectionHeader: string;
}

export const useNavigationStyles = (): INavigationStyles => {
  return {
    root: css({
      width: '100%',
    }),
    sectionHeader: css({
      color: tokens.colorNeutralForeground3,
      fontSize: tokens.fontSizeBase200,
      fontWeight: tokens.fontWeightSemibold as unknown as number,
      padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    }),
  };
};
