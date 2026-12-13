import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IWorldMapControlStyles {
  searchOverlay: string;
}

export const useWorldMapControlStyles = (
  hasPerspective: boolean,
): IWorldMapControlStyles => ({
  searchOverlay: css({
    position: 'absolute',
    top: hasPerspective
      ? 'clamp(3.5rem, 18%, 10rem)'
      : tokens.spacingVerticalM,
    left: tokens.spacingHorizontalM,
    zIndex: 2,
    width: 'min(22rem, calc(100% - 7rem))',
    filter: `drop-shadow(0 ${tokens.spacingVerticalXXS} ${tokens.spacingVerticalXS} ${tokens.colorNeutralShadowAmbient})`,
  }),
});
