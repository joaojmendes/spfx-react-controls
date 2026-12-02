import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
const OVERDUE_HOVER_COLOR = tokens.colorStatusWarningBorder1;

export interface IEventCardStyles {
  card: string;
  image: string;
  imageOverlay: string;
  imageBadgeWrapper: string;
  overlayImage: string;
  content: string;
  categoryLabel: string;
  overlayCategoryLabel: string;
  headline: string;
  overlayHeadline: string;
  metaStack: string;
  overlayMeta: string;
  overlayCard: string;
  overlayContent: string;
  overlayDateBadgeRow: string;
  overlayContentArea: string;
  headlineLink: string;
  settingsButtonWrapper: string;
  interactive: string;
}

export const useEventCardStyles = (isOverDue = false): IEventCardStyles => ({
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
      'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 55%, transparent 100%)',
    pointerEvents: 'none',
  }),

  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`,
    flex: 1,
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
    lineHeight: tokens.lineHeightBase400,
    textShadow: '0 1px 4px rgba(0,0,0,0.6)',
  }),

  metaStack: css({
    marginTop: 'auto',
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
    top: tokens.spacingVerticalXS,
    right: tokens.spacingHorizontalS,
    zIndex: 3,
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

  overlayDateBadgeRow: css({
    position: 'relative',
    zIndex: 1,
    marginTop: 'auto',
  }),

  overlayContentArea: css({
    position: 'relative',
    zIndex: 1,
  }),

  overlayMeta: css({
    marginTop: tokens.spacingVerticalM,
  }),

  interactive: css({
    cursor: 'pointer',
  }),
});
