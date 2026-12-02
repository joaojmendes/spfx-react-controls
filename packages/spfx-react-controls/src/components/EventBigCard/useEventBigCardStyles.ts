import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
const OVERDUE_HOVER_COLOR = tokens.colorStatusWarningBorder1;

export interface IEventBigCardStyles {
  card: string;
  imageContainer: string;
  image: string;
  imageOverlay: string;
  imageBadgeWrapper: string;
  dateBadgePanel: string;
  overlayImage: string;
  overlaySpacer: string;
  overlayDateBadgeRow: string;
  overlayContentArea: string;
  contentArea: string;
  categoryLabel: string;
  headline: string;
  overlayHeadline: string;
  metaStack: string;
  metaOverlay: string;
  descriptionPaddingOverlay: string;
  descriptionPaddingDefault: string;
  overlayCard: string;
  overlayContent: string;
  headlineLink: string;
  settingsButtonWrapper: string;
  interactive: string;
}

export const useEventBigCardStyles = (isOverDue = false): IEventBigCardStyles => ({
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
    position: 'relative',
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

  dateBadgePanel: css({
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    background: tokens.colorBrandBackground,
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

  contentArea: css({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    overflow: 'hidden',
  }),

  categoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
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
    paddingTop: tokens.spacingVerticalL,
  }),

  metaOverlay: css({
    paddingTop: tokens.spacingVerticalS,
  }),

  descriptionPaddingOverlay: css({
    paddingTop: tokens.spacingHorizontalM,
  }),

  descriptionPaddingDefault: css({
    paddingTop: tokens.spacingHorizontalS,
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
    top: tokens.spacingVerticalS,
    right: tokens.spacingHorizontalS,
    zIndex: 2,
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

  overlaySpacer: css({
    flex: 1,
  }),

  overlayDateBadgeRow: css({
    position: 'relative',
    zIndex: 1,
  }),

  overlayContentArea: css({
    position: 'relative',
    zIndex: 1,
  }),

  interactive: css({
    cursor: 'pointer',
  }),
});
