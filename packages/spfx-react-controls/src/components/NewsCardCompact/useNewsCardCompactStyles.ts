import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export const OVERDUE_COLOR = tokens.colorStatusWarningForeground1;
export const OVERDUE_COLOR_HOVER = tokens.colorStatusWarningBorder1;
const OVERDUE_HOVER_COLOR = OVERDUE_COLOR_HOVER;

export interface INewsCardCompactStyles {
  card: string;
  imageContainer: string;
  image: string;
  contentArea: string;
  categoryLabel: string;
  headlineLink: string;
  headlineHover: string;
  // overlay variant
  overlayCard: string;
  overlayContent: string;
  overlayCategoryLabel: string;
  /** Absolutely-positioned wrapper for the settings gear button */
  settingsButtonWrapper: string;
  /** Hides body text on mobile viewports (≤480px) */
  bodyTextHideOnMobile: string;
}

export const useNewsCardCompactStyles = (
  isOverDue = false,
  imagePosition: 'left' | 'right' = 'left',
  variant: 'default' | 'flat' | 'overlay' = 'default',
  imageUrl?: string,
): INewsCardCompactStyles => ({
  card: css(
    variant === 'flat'
      ? {
          display: "flex",
          flexDirection: imagePosition === 'right' ? 'row-reverse' : 'row',
          borderRadius: 0,
          border: "none",
          borderLeft: `3px solid transparent`,
          borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
          background: tokens.colorNeutralBackground1,
          boxShadow: "none",
          overflow: "hidden",
          outline: "none",
          position: 'relative' as const,
          transition: "background 0.15s ease, border-left-color 0.15s ease",
          "&:hover": {
            background: tokens.colorBrandBackground2,
            
          },
          "&:focus-visible": {
            outline: `2px solid ${tokens.colorBrandStroke1}`,
            outlineOffset: "2px",
          },
        }
      : {
          display: "flex",
          flexDirection: imagePosition === 'right' ? 'row-reverse' : 'row',
          borderRadius: "8px",
          border: `1px solid ${isOverDue ? OVERDUE_COLOR : tokens.colorNeutralStroke2}`,
          background: tokens.colorNeutralBackground1,
          boxShadow: tokens.shadow4,
          overflow: "hidden",
          outline: "none",
          position: 'relative' as const,
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
          "&:hover": {
            borderColor: isOverDue
              ? OVERDUE_HOVER_COLOR
              : tokens.colorNeutralStroke1Pressed,
            boxShadow: tokens.shadow8,
          },
          "&:focus-visible": {
            outline: `2px solid ${tokens.colorBrandStroke1}`,
            outlineOffset: "2px",
          },
        }
  ),

  imageContainer: css({
    overflow: "hidden",
    
    flexShrink: 0,
    alignSelf: 'stretch',
  }),

  image: css({
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
    transition: "transform 0.3s ease",
    "&:hover": {
      transform: "scale(1.04)",
    },
  }),

  contentArea: css({
    flex: 1,
    minWidth: 0,
  }),

  categoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    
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

  headlineHover: css({
    textDecoration: 'none',
    transition: 'color 0.15s ease',
    '&:hover': {
      color: tokens.colorBrandForeground1,
      textDecoration: 'underline',
    },
  }),

  overlayCard: css({
    position: 'relative',
    backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundColor: !imageUrl ? tokens.colorNeutralBackground3 : undefined,
    borderRadius: '8px',
    overflow: 'hidden',
    outline: 'none',
    transition: 'box-shadow 0.2s ease',
    '&:hover': {
      boxShadow: tokens.shadow16,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '2px',
    },
  }),

  overlayContent: css({
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 70%, transparent 100%)',
    pointerEvents: 'none',
  }),

  overlayCategoryLabel: css({
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    
  }),

  settingsButtonWrapper: css({
    position: 'absolute',
    top: tokens.spacingVerticalXS,
    right: tokens.spacingHorizontalXS,
    zIndex: 10,
  }),

  bodyTextHideOnMobile: css({
    '@media (max-width: 480px)': {
      display: 'none',
    },
  }),
});
