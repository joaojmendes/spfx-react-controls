import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useSpotlightStyles = () => {
  const styles = {

    // ─── Backdrop Overlay ────────────────────────────────────
    backdrop: css({
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.35)',
      backdropFilter: 'blur(4px)',
      zIndex: 999999,
    }),

    // ─── Dialog Surface ──────────────────────────────────────
    surface: css({
      padding: '0 !important',
      overflow: 'hidden',
      borderRadius: tokens.borderRadiusXLarge,
      boxShadow: tokens.shadow64,
    }),

    // ─── Search ──────────────────────────────────────────────
    search: css({
      padding: tokens.spacingVerticalM,
      paddingInline: tokens.spacingHorizontalL,
      width: '100%',
      boxSizing: 'border-box',
      
      '& > div': {
        width: '100%',
      },
    }),

    // ─── Actions List (scrollable container) ─────────────────
    actionsList: css({
      borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
      overflowY: 'auto',
      
    }),

    // ─── Single Action ───────────────────────────────────────
    action: css({
      alignItems: 'flex-start',
      width: '100%',
      padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
      textAlign: 'left',
      gap: tokens.spacingHorizontalM,
      transition: 'background-color 0.1s ease',
      '&:hover': {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
      '&[data-spotlight-selected="true"]': {
        backgroundColor: tokens.colorBrandBackground,
        color: tokens.colorNeutralForegroundOnBrand,
      },
    }),

    // ─── Action Body (label + description container) ─────────
    actionBody: css({
      flex: 1,
      minWidth: 0,
    }),

    // ─── Action Sections (icon wrappers) ─────────────────────
    actionSectionLeft: css({
      flexShrink: 0,
      fontSize: '30px',
      paddingTop: '2px',
      color: tokens.colorNeutralForeground3,
      '[data-spotlight-selected="true"] &': {
        color: tokens.colorNeutralForegroundOnBrand,
        opacity: 0.85,
      },
    }),

    actionSectionRight: css({
      flexShrink: 0,
      color: tokens.colorNeutralForeground3,
      '[data-spotlight-selected="true"] &': {
        color: tokens.colorNeutralForegroundOnBrand,
        opacity: 0.7,
      },
    }),

    // ─── Action Description ──────────────────────────────────
    actionDescription: css({
      '[data-spotlight-selected="true"] &': {
        color: tokens.colorNeutralForegroundOnBrand,
        opacity: 0.7,
      },
    }),

    // ─── Actions Group ───────────────────────────────────────
    actionsGroup: css({
      '&:not(:first-child)': {
        marginTop: tokens.spacingVerticalM,
      },
    }),

    actionsGroupLabel: css({
      textTransform: 'uppercase' as const,
      paddingInline: tokens.spacingHorizontalL,
      paddingBlock: tokens.spacingVerticalXS,
    }),

    // ─── Empty State ─────────────────────────────────────────
    empty: css({
      padding: tokens.spacingVerticalL,
    }),

    // ─── Footer ──────────────────────────────────────────────
    footer: css({
      borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    
    }),

    // ─── Query Highlight ─────────────────────────────────────
    highlight: css({
      backgroundColor: tokens.colorPaletteYellowBackground2,
      color: 'inherit',
      borderRadius: tokens.borderRadiusSmall,
      padding: '0 1px',
      '[data-spotlight-selected="true"] &': {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
      },
    }),
  };

  return styles;
};
