import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
const OVERDUE_HOVER_COLOR = tokens.colorStatusWarningBorder1;

export interface IEventCardCompactStyles {
  card: string;
  leftPanel: string;
  contentArea: string;
  categoryLabel: string;
  headlineLink: string;
  headline: string;
  headlineHover: string;
  overlayHeadline: string;
  overlayCard: string;
  overlayContent: string;
  overlayCategoryLabel: string;
  image: string;
  imageOverlay: string;
  imageBadgeWrapper: string;
  badgeCenteredWrapper: string;
  leftPanelBrandBg: string;
  overlayDateBadgeRow: string;
  overlayContentArea: string;
  interactive: string;
  settingsButtonWrapper: string;
  /** Hides description on mobile viewports (≤480px) */
  descriptionHideOnMobile: string;
}

export const useEventCardCompactStyles = (
  isOverDue = false,
  imagePosition: 'left' | 'right' = 'left',
  variant: 'default' | 'flat' | 'overlay' = 'default',
): IEventCardCompactStyles => ({
  card: css(
    variant === 'flat'
      ? {
          display: 'flex',
          flexDirection: imagePosition === 'right' ? 'row-reverse' : 'row',
          borderRadius: 0,
          border: 'none',
          borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
          background: tokens.colorNeutralBackground1,
          boxShadow: 'none',
          overflow: 'hidden',
          outline: 'none',
          position: 'relative' as const,
          transition: 'background 0.15s ease',
          '&:hover': {
            background: tokens.colorBrandBackground2,
          },
          '&:focus-visible': {
            outline: `2px solid ${tokens.colorBrandStroke1}`,
            outlineOffset: '2px',
          },
        }
      : {
          display: 'flex',
          flexDirection: imagePosition === 'right' ? 'row-reverse' : 'row',
          borderRadius: '8px',
          border: `1px solid ${isOverDue ? OVERDUE_COLOR : tokens.colorNeutralStroke2}`,
          background: tokens.colorNeutralBackground1,
          boxShadow: tokens.shadow4,
          overflow: 'hidden',
          outline: 'none',
          position: 'relative' as const,
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          '&:hover': {
            borderColor: isOverDue ? OVERDUE_HOVER_COLOR : tokens.colorNeutralStroke1Pressed,
            boxShadow: tokens.shadow8,
          },
          '&:focus-visible': {
            outline: `2px solid ${tokens.colorBrandStroke1}`,
            outlineOffset: '2px',
          },
        }
  ),

  leftPanel: css({
    overflow: 'hidden',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'stretch',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 80,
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

  overlayCategoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    textShadow: '0 1px 3px rgba(0,0,0,0.85)',
  }),

  headlineLink: css({
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'none',
    },
  }),

  headlineHover: css({
    lineHeight: tokens.lineHeightBase400,
    transition: 'color 0.15s ease',
    '&:hover': {
      color: tokens.colorBrandForeground1,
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

  settingsButtonWrapper: css({
    position: 'absolute',
    top: tokens.spacingVerticalS,
    right: tokens.spacingHorizontalS,
    zIndex: 2,
  }),

  headline: css({
    lineHeight: tokens.lineHeightBase400,
  }),

  overlayHeadline: css({
    lineHeight: tokens.lineHeightBase400,
    textShadow: '0 1px 4px rgba(0,0,0,0.6)',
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

  badgeCenteredWrapper: css({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),

  leftPanelBrandBg: css({
    backgroundColor: tokens.colorBrandBackground,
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

  interactive: css({
    cursor: 'pointer',
  }),

  descriptionHideOnMobile: css({
    '@media (max-width: 480px)': {
      display: 'none',
    },
  }),
});
