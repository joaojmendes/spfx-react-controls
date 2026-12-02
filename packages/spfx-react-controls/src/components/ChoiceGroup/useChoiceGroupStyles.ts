import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useChoiceGroupStyles = () =>
  useMemo(
    () => ({
      tile: css({
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: tokens.spacingVerticalS,
        padding: tokens.spacingVerticalM,
        backgroundColor: tokens.colorNeutralBackground2,
        borderRadius: tokens.borderRadiusMedium,
        border: `1.5px solid ${tokens.colorNeutralStroke2}`,
        cursor: 'pointer',
        userSelect: 'none',
        transition: `border-color ${tokens.durationNormal} ${tokens.curveEasyEase}, background-color ${tokens.durationNormal} ${tokens.curveEasyEase}, box-shadow ${tokens.durationNormal} ${tokens.curveEasyEase}`,
        '&:hover': {
          backgroundColor: tokens.colorNeutralBackground2Hover,
          borderColor: tokens.colorNeutralStroke1Hover,
        },
        '&:focus-visible': {
          outline: `2px solid ${tokens.colorBrandStroke1}`,
          outlineOffset: '2px',
        },
      }),

      tileSelected: css({
        borderColor: tokens.colorBrandStroke1,
        borderWidth: '2px',
        backgroundColor: tokens.colorNeutralBackground1,
        boxShadow: tokens.shadow4,
        '&:hover': {
          backgroundColor: tokens.colorNeutralBackground1Hover,
          borderColor: tokens.colorBrandStroke1,
        },
      }),

      tileDisabled: css({
        opacity: 0.45,
        cursor: 'not-allowed',
        pointerEvents: 'none',
      }),

      radioIndicator: css({
        position: 'absolute',
        top: tokens.spacingVerticalXS,
        right: tokens.spacingHorizontalXS,
        pointerEvents: 'none',
      }),

      iconArea: css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: tokens.colorNeutralForeground3,
        flexShrink: 0,
      }),

      image: css({
        objectFit: 'contain',
        borderRadius: tokens.borderRadiusSmall,
      }),

      label: css({
        textAlign: 'center',
        lineHeight: tokens.lineHeightBase200,
      }),

      labelSelected: css({
        fontWeight: tokens.fontWeightSemibold,
      }),
    }),
    []
  );
