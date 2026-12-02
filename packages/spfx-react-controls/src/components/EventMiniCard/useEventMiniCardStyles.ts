import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IEventMiniCardStyles {
  card: string;
  headlineLink: string;
  headlineHover: string;
  contentArea: string;
  imagePanel: string;
  imagePanelBrand: string;
  image: string;
  imageOverlay: string;
  imageBadgeWrapper: string;
  badgeMonth: string;
  badgeDay: string;
}

export const useEventMiniCardStyles = (): IEventMiniCardStyles => ({
  card: css({
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    background: tokens.colorNeutralBackground1,
    outline: 'none',
    overflow: 'hidden',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  }),
  headlineLink: css({
    display: 'block',
    minWidth: 0,
    textDecoration: 'none',
     
  }),
  headlineHover: css({
    transition: 'color 0.15s ease',
    '&:hover': {
      color: tokens.colorBrandForeground1,
    },
  }),
  contentArea: css({
    flex: 1,
    minWidth: 0,
  }),
  imagePanel: css({
    flexShrink: 0,
    width: '72px',
    alignSelf: 'stretch',
    position: 'relative',
    overflow: 'hidden',
    // pull flush against card edges (cancel the card's paddingTop/Bottom/Left)
    marginTop: `calc(-1 * ${tokens.spacingVerticalS})`,
    marginBottom: `calc(-1 * ${tokens.spacingVerticalS})`,
    marginLeft: `calc(-1 * ${tokens.spacingHorizontalM})`,
  }),
  imagePanelBrand: css({
    backgroundColor: tokens.colorBrandBackground,
  }),
  image: css({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  }),
  imageOverlay: css({
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0.35)',
    zIndex: 0,
    pointerEvents: 'none',
  }),
  imageBadgeWrapper: css({
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  badgeMonth: css({
    letterSpacing: '0.05em',
  }),
  badgeDay: css({
    lineHeight: '1',
    fontVariantNumeric: 'tabular-nums',
  }),
});
