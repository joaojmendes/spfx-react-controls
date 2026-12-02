import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

const focusRing = `0 0 0 2px ${tokens.colorStrokeFocus2}`;

export const useAniversariesStyles = () => ({
  root: css({
    width: '100%',
    minWidth: 0,
    fontFamily: tokens.fontFamilyBase,
  }),

  header: css({
    minWidth: 0,
    marginBottom: tokens.spacingVerticalS,
  }),

  headingText: css({
    minWidth: 0,
  }),

  description: css({
    color: tokens.colorNeutralForeground2,
  }),

  list: css({
    minWidth: 0,
  }),

  row: css({
    position: 'relative',
    minWidth: 0,
    overflow: 'hidden',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    background: `linear-gradient(115deg, ${tokens.colorNeutralBackground1} 0%, ${tokens.colorNeutralBackground2} 100%)`,
    boxShadow: tokens.shadow2,
    cursor: 'default',
    transition: 'transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease, background 140ms ease',

    ':hover': {
      borderColor: tokens.colorNeutralStroke1Hover,
      background: `linear-gradient(115deg, ${tokens.colorNeutralBackground1Hover} 0%, ${tokens.colorNeutralBackground3} 100%)`,
      boxShadow: tokens.shadow4,
      transform: 'translateY(-1px)',
    },

    ':focus-within': {
      boxShadow: focusRing,
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      ':hover': {
        transform: 'none',
      },
    },
  }),

  clickableRow: css({
    cursor: 'pointer',
  }),

  featuredRow: css({
    borderColor: tokens.colorBrandStroke2,
    background: `
      radial-gradient(circle at 88% 18%, ${tokens.colorPaletteYellowBackground2} 0, transparent 28%),
      radial-gradient(circle at 4% 110%, ${tokens.colorPaletteLightGreenBackground2} 0, transparent 36%),
      linear-gradient(115deg, ${tokens.colorBrandBackground2} 0%, ${tokens.colorNeutralBackground1} 52%, ${tokens.colorPaletteBerryBackground2} 130%)
    `,
    boxShadow: tokens.shadow8,

    ':hover': {
      borderColor: tokens.colorBrandStroke1,
      background: `
        radial-gradient(circle at 88% 18%, ${tokens.colorPaletteYellowBackground2} 0, transparent 30%),
        radial-gradient(circle at 4% 110%, ${tokens.colorPaletteLightGreenBackground2} 0, transparent 38%),
        linear-gradient(115deg, ${tokens.colorBrandBackground2Hover} 0%, ${tokens.colorNeutralBackground1Hover} 52%, ${tokens.colorPaletteBerryBackground2} 130%)
      `,
      boxShadow: tokens.shadow16,
    },

    '::before': {
      position: 'absolute',
      insetBlock: 0,
      insetInlineStart: 0,
      width: '4px',
      content: '""',
      background: `linear-gradient(180deg, ${tokens.colorBrandBackground}, ${tokens.colorPaletteBerryForeground2})`,
    },
  }),

  rowContent: css({
    position: 'relative',
    zIndex: 2,
    minWidth: 0,
    minHeight: '62px',
  }),

  identity: css({
    flex: '1 1 auto',
    minWidth: 0,
  }),

  avatarWrap: css({
    position: 'relative',
    flex: '0 0 auto',
    borderRadius: tokens.borderRadiusCircular,
  }),

  featuredAvatarWrap: css({
    padding: '2px',
    background: `linear-gradient(135deg, ${tokens.colorBrandBackground}, ${tokens.colorPaletteBerryForeground2})`,
    boxShadow: `0 0 0 3px ${tokens.colorBrandBackground2}`,
  }),

  avatar: css({
    display: 'flex',
  }),

  sparkle: css({
    position: 'absolute',
    insetInlineEnd: '-5px',
    insetBlockStart: '-6px',
    zIndex: 3,
    display: 'grid',
    width: '18px',
    height: '18px',
    placeItems: 'center',
    border: `2px solid ${tokens.colorNeutralBackground1}`,
    borderRadius: tokens.borderRadiusCircular,
    color: tokens.colorPaletteYellowForeground1,
    backgroundColor: tokens.colorPaletteYellowBackground2,
    boxShadow: tokens.shadow4,
  }),

  personText: css({
    flex: '1 1 auto',
    minWidth: 0,
  }),

  employeeName: css({
    color: tokens.colorNeutralForeground1,
  }),

  details: css({
    color: tokens.colorNeutralForeground2,
  }),

  nextUpBadge: css({
    flex: '0 0 auto',
  }),

  meta: css({
    flex: '0 0 auto',
  }),

  date: css({
    color: tokens.colorNeutralForeground2,
    whiteSpace: 'nowrap',
  }),

  yearsBadge: css({
    minWidth: '66px',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
  }),

  action: css({
    position: 'relative',
    zIndex: 4,
    flex: '0 0 auto',
  }),

  stateCard: css({
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    background: `linear-gradient(115deg, ${tokens.colorNeutralBackground1} 0%, ${tokens.colorNeutralBackground2} 100%)`,
  }),

  stateText: css({
    color: tokens.colorNeutralForeground2,
    textAlign: 'center',
  }),

  confettiLayer: css({
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    overflow: 'hidden',
    pointerEvents: 'none',
  }),

  confetti1: css({
    position: 'absolute',
    insetInlineEnd: '12%',
    insetBlockStart: '10px',
    width: '6px',
    height: '13px',
    borderRadius: '3px',
    backgroundColor: tokens.colorPaletteBerryForeground2,
    transform: 'rotate(25deg)',
    opacity: 0.75,
  }),

  confetti2: css({
    position: 'absolute',
    insetInlineEnd: '5%',
    insetBlockStart: '37px',
    width: '8px',
    height: '8px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorPaletteYellowForeground1,
    opacity: 0.72,
  }),

  confetti3: css({
    position: 'absolute',
    insetInlineEnd: '22%',
    insetBlockStart: '43px',
    width: '5px',
    height: '12px',
    borderRadius: '3px',
    backgroundColor: tokens.colorPaletteLightGreenForeground2,
    transform: 'rotate(-35deg)',
    opacity: 0.68,
  }),

  confetti4: css({
    position: 'absolute',
    insetInlineStart: '46%',
    insetBlockStart: '8px',
    width: '5px',
    height: '9px',
    borderRadius: '3px',
    backgroundColor: tokens.colorBrandForeground1,
    transform: 'rotate(55deg)',
    opacity: 0.45,
  }),

  hideOnNarrow: css({
    '@container (max-width: 420px)': {
      display: 'none',
    },
  }),

  containerQuery: css({
    containerType: 'inline-size',
  }),
});
