import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IPollStyles {
  root: string;
  header: string;
  iconBadge: string;
  headerCopy: string;
  question: string;
  description: string;
  optionList: string;
  option: string;
  optionSelected: string;
  optionDisabled: string;
  radio: string;
  radioSelected: string;
  radioDot: string;
  optionLabel: string;
  optionCheck: string;
  results: string;
  resultRow: string;
  resultHeader: string;
  resultLabel: string;
  resultPercent: string;
  barTrack: string;
  barFill: string;
  barFillSelected: string;
  footer: string;
  totalVotes: string;
  voteButton: string;
}

const brandGradient = `linear-gradient(135deg, ${tokens.colorBrandBackground} 0%, ${tokens.colorBrandBackgroundHover} 100%)`;
const brandGradientPressed = `linear-gradient(135deg, ${tokens.colorBrandBackgroundHover} 0%, ${tokens.colorBrandBackgroundPressed} 100%)`;
const selectedGradient = `linear-gradient(135deg, ${tokens.colorBrandBackground2} 0%, ${tokens.colorNeutralBackground1} 100%)`;
const focusRing = `0 0 0 ${tokens.strokeWidthThick} ${tokens.colorBrandBackground2}`;

export const usePollStyles = (): IPollStyles =>
  useMemo(
    () => ({
      root: css({
        position: 'relative',
        isolation: 'isolate',
        boxSizing: 'border-box',
        width: '100%',
        maxWidth: '44rem',
        marginInline: 'auto',
        minWidth: 0,
        overflow: 'hidden',
        padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalL}`,
        border: 'none',
        borderRadius: tokens.borderRadiusXLarge,
        backgroundColor: tokens.colorNeutralBackground1,
        boxShadow: tokens.shadow4,
        transition: `box-shadow ${tokens.durationNormal} ${tokens.curveEasyEase}, border-color ${tokens.durationNormal} ${tokens.curveEasyEase}`,

        '@media (min-width: 40rem)': {
          padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
        },

        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
        },
      }),

      header: css({
        position: 'relative',
        zIndex: 1,
        minWidth: 0,
      }),

      iconBadge: css({
        flex: '0 0 auto',
        width: '3rem',
        height: '3rem',
        color: tokens.colorNeutralForegroundOnBrand,
        background: brandGradient,
        borderRadius: tokens.borderRadiusLarge,
        boxShadow: tokens.shadow8,
        fontSize: tokens.fontSizeBase600,

        '@media (min-width: 40rem)': {
          width: '3.5rem',
          height: '3.5rem',
        },
      }),

      headerCopy: css({
        flex: '1 1 auto',
        minWidth: 0,
      }),

      question: css({
        color: tokens.colorNeutralForeground1,
        overflowWrap: 'anywhere',
      }),

      description: css({
        color: tokens.colorNeutralForeground2,
        overflowWrap: 'anywhere',
      }),

      optionList: css({
        position: 'relative',
        zIndex: 1,
        width: '100%',
      }),

      option: css({
        boxSizing: 'border-box',
        width: '100%',
        minHeight: '4.25rem',
        padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
        borderRadius: tokens.borderRadiusLarge,
        background: `linear-gradient(135deg, ${tokens.colorNeutralBackground1} 0%, ${tokens.colorNeutralBackground2} 100%)`,
        boxShadow: tokens.shadow2,
        cursor: 'pointer',
        userSelect: 'none',
        transition: `transform ${tokens.durationNormal} ${tokens.curveEasyEase}, box-shadow ${tokens.durationNormal} ${tokens.curveEasyEase}, border-color ${tokens.durationNormal} ${tokens.curveEasyEase}, background ${tokens.durationNormal} ${tokens.curveEasyEase}`,

        ':hover': {
          borderColor: tokens.colorBrandStroke2,
          background: `linear-gradient(135deg, ${tokens.colorNeutralBackground1Hover} 0%, ${tokens.colorBrandBackground2} 100%)`,
          boxShadow: tokens.shadow8,
          transform: 'translateY(-1px)',
        },

        ':focus-visible': {
          outline: 'none',
          boxShadow: focusRing,
        },

        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          ':hover': {
            transform: 'none',
          },
        },
      }),

      optionSelected: css({
        borderColor: tokens.colorBrandStroke1,
        background: selectedGradient,
        boxShadow: `${focusRing}, ${tokens.shadow8}`,

        ':hover': {
          borderColor: tokens.colorBrandStroke1,
          background: `linear-gradient(135deg, ${tokens.colorBrandBackground2Hover} 0%, ${tokens.colorNeutralBackground1Hover} 100%)`,
        },
      }),

      optionDisabled: css({
        opacity: 0.55,
        cursor: 'not-allowed',
        pointerEvents: 'none',
      }),

      radio: css({
        display: 'flex',
        flex: '0 0 auto',
        alignItems: 'center',
        justifyContent: 'center',
        width: tokens.spacingVerticalXXL,
        height: tokens.spacingVerticalXXL,
        border: `${tokens.strokeWidthThick} solid ${tokens.colorNeutralStrokeAccessible}`,
        borderRadius: tokens.borderRadiusCircular,
        backgroundColor: tokens.colorNeutralBackground1,
        transition: `background ${tokens.durationNormal} ${tokens.curveEasyEase}, border-color ${tokens.durationNormal} ${tokens.curveEasyEase}`,
      }),

      radioSelected: css({
        borderColor: tokens.colorBrandStroke1,
        background: brandGradient,
      }),

      radioDot: css({
        width: tokens.spacingHorizontalS,
        height: tokens.spacingHorizontalS,
        borderRadius: tokens.borderRadiusCircular,
        backgroundColor: tokens.colorNeutralForegroundOnBrand,
      }),

      optionLabel: css({
        flex: '1 1 auto',
        minWidth: 0,
        color: tokens.colorNeutralForeground1,
        overflowWrap: 'anywhere',
      }),

      optionCheck: css({
        flex: '0 0 auto',
        color: tokens.colorBrandForeground1,
      }),

      results: css({
        position: 'relative',
        zIndex: 1,
        width: '100%',
      }),

      resultRow: css({
        width: '100%',
        minWidth: 0,
      }),

      resultHeader: css({
        width: '100%',
        minWidth: 0,
      }),

      resultLabel: css({
        flex: '1 1 auto',
        minWidth: 0,
      }),

      resultPercent: css({
        flex: '0 0 auto',
        color: tokens.colorNeutralForeground2,
      }),

      barTrack: css({
        width: '100%',
        height: tokens.spacingVerticalS,
        overflow: 'hidden',
        borderRadius: tokens.borderRadiusCircular,
        backgroundColor: tokens.colorNeutralBackground4,
        boxShadow: tokens.shadow2,
      }),

      barFill: css({
        height: '100%',
        minWidth: 0,
        borderRadius: tokens.borderRadiusCircular,
        background: brandGradient,
        boxShadow: tokens.shadow4,
        transition: `width ${tokens.durationSlower} ${tokens.curveDecelerateMax}`,

        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
        },
      }),

      barFillSelected: css({
        background: brandGradientPressed,
      }),

      footer: css({
        position: 'relative',
        zIndex: 1,
        width: '100%',
        minWidth: 0,
        paddingTop: tokens.spacingVerticalL,
        borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      }),

      totalVotes: css({
        color: tokens.colorNeutralForeground2,
      }),

      voteButton: css({
        width: '100%',
        minWidth: '8rem',
        borderColor: 'transparent',
        borderRadius: tokens.borderRadiusLarge,
        background: brandGradient,
        boxShadow: tokens.shadow4,

        ':hover': {
          borderColor: 'transparent',
          background: brandGradientPressed,
          boxShadow: tokens.shadow8,
        },

        ':active': {
          background: brandGradientPressed,
        },

        ':disabled': {
          background: tokens.colorNeutralBackground4,
          color: tokens.colorNeutralForegroundDisabled,
          boxShadow: 'none',
        },

        '@media (min-width: 40rem)': {
          width: 'auto',
        },
      }),
    }),
    [],
  );
