import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
const OVERDUE_HOVER_COLOR = tokens.colorStatusWarningBorder1;

export interface INewsBigCardStyles {
  card: string;
  imageContainer: string;
  image: string;
  overlayImage: string;
  contentArea: string;
  categoryLabel: string;
  headline: string;
  overlayHeadline: string;
  overlayAuthor: string;
  overlayDate: string;
  metaStack: string;
  author: string;
  date: string;
  overlayCard: string;
  overlayContent: string;
  headlineLink: string;
  settingsButtonWrapper: string;
}

export const useNewsBigCardStyles = (isOverDue = false): INewsBigCardStyles => ({
  card: css({
    display: 'flex',
    flexDirection: 'row',
    borderRadius: '8px',
    border: `1px solid ${isOverDue ? OVERDUE_COLOR : tokens.colorNeutralStroke2}`,
    background: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
    overflow: 'hidden',
    outline: 'none',
    position: 'relative',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      borderColor: isOverDue ? OVERDUE_HOVER_COLOR : tokens.colorNeutralStroke1Pressed,
      boxShadow: tokens.shadow16,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '2px',
    },
  }),

  imageContainer: css({
    flexShrink: 0,
    overflow: 'hidden',
    alignSelf: 'stretch',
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
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: tokens.shadow28,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '2px',
    },
  }),

  overlayContent: css({
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
    pointerEvents: 'none',
  }),

  contentArea: css({
    flex: 1,
    minWidth: 0,
  }),

  categoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    
  }),

  headline: css({
    transition: 'color 0.15s ease',
    '&:hover': {
      color: tokens.colorBrandForeground1,
    },
  }),

  overlayHeadline: css({
    lineHeight: '1.3',
    transition: 'color 0.15s ease',
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
    '&:hover': {
      color: 'rgba(255,255,255,0.75)',
    },
  }),

  overlayAuthor: css({
    lineHeight: tokens.lineHeightBase200,
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
  }),

  overlayDate: css({
    lineHeight: tokens.lineHeightBase200,
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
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

  settingsButtonWrapper: css({
    position: 'absolute',
    top: '15px',
    right: '20px',
    zIndex: 10,
    background: 'rgba(0,0,0,0.4)',
    borderRadius: tokens.borderRadiusCircular,
  }),

});
