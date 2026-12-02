import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
const OVERDUE_HOVER_COLOR = tokens.colorStatusWarningBorder1;

export interface INewsCardStyles {
  card: string;
  image: string;
  overlayImage: string;
  content: string;
  categoryLabel: string;
  overlayCategoryLabel: string;
  headline: string;
  overlayHeadline: string;
  metaStack: string;
  author: string;
  date: string;
  // overlay variant
  overlayCard: string;
  overlayContent: string;
  headlineLink: string;
  /** Absolutely-positioned wrapper for the settings gear button */
  settingsButtonWrapper: string;
  /** Hides body text on mobile viewports (≤480px) */
  bodyTextHideOnMobile: string;
}

export const useNewsCardStyles = (isOverDue = false): INewsCardStyles => ({
  card: css({
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '8px',
    border: `1px solid ${isOverDue ? OVERDUE_COLOR : tokens.colorNeutralStroke2}`,
    background: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
    overflow: 'hidden',
    outline: 'none',
    height: '100%',
    position: 'relative',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      borderColor: isOverDue ? OVERDUE_HOVER_COLOR : tokens.colorNeutralStroke1Pressed,
      boxShadow: tokens.shadow8,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '2px',
    },
  }),

  image: css({
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
    transition: 'transform 0.3s ease',
    '&:hover': {
      transform: 'scale(1.03)',
    },
  }),

  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`,
    flex: 1,
  }),


  overlayImage: css({
    '&&': {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
    },
  }),

  overlayCard: css({
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    outline: 'none',
    height: '100%',
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: tokens.shadow16,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorNeutralStroke2}`,
      outlineOffset: '2px',
    },
  }),

  overlayContent: css({
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
    pointerEvents: 'none',
  }),

  categoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
   
  }),

  overlayCategoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
  }),

  headline: css({
    lineHeight: tokens.lineHeightBase400,
    transition: 'color 0.15s ease',
    '&:hover': {
      color: tokens.colorBrandForeground1,
    },
  }),

  overlayHeadline: css({
    transition: 'color 0.15s ease',
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
    '&:hover': {
      color: 'rgba(255,255,255,0.75)',
    },
  }),

  metaStack: css({
    marginTop: 'auto',
  }),

  author: css({
    lineHeight: tokens.lineHeightBase200,
  }),

  date: css({
    lineHeight: tokens.lineHeightBase200,
  }),

  settingsButtonWrapper: css({
    position: 'absolute',
    top: '15px',
    right: '20px',
    zIndex: 10,
    background: 'rgba(0,0,0,0.4)',
    borderRadius: tokens.borderRadiusCircular,
  }),

  headlineLink: css({
    display: 'block',
    color: 'inherit',
    textDecoration: 'none',
    '&:hover *': {
      textDecoration: 'underline',
      textDecorationColor: 'currentColor',
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '2px',
      borderRadius: tokens.borderRadiusSmall,
    },
  }),

  bodyTextHideOnMobile: css({
    '@media (max-width: 480px)': {
      display: 'none',
    },
  }),

});
