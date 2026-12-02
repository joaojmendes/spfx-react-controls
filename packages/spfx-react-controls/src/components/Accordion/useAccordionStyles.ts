import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { AccordionAppearance, AccordionSize } from './IAccordionProps';

export interface IAccordionStyleOptions {
  appearance: AccordionAppearance;
  size: AccordionSize;
}

interface ISizeMetrics {
  headerPaddingBlock: string;
  headerPaddingInline: string;
  panelPaddingBlock: string;
  panelPaddingInline: string;
  fontSize: string;
  lineHeight: string;
}

const SIZE_METRICS: Readonly<Record<AccordionSize, ISizeMetrics>> = {
  small: {
    headerPaddingBlock: tokens.spacingVerticalXS,
    headerPaddingInline: tokens.spacingHorizontalS,
    panelPaddingBlock: tokens.spacingVerticalS,
    panelPaddingInline: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
  },
  medium: {
    headerPaddingBlock: tokens.spacingVerticalM,
    headerPaddingInline: tokens.spacingHorizontalM,
    panelPaddingBlock: tokens.spacingVerticalM,
    panelPaddingInline: tokens.spacingHorizontalM,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
  },
  large: {
    headerPaddingBlock: tokens.spacingVerticalM,
    headerPaddingInline: tokens.spacingHorizontalL,
    panelPaddingBlock: tokens.spacingVerticalL,
    panelPaddingInline: tokens.spacingHorizontalL,
    fontSize: tokens.fontSizeBase400,
    lineHeight: tokens.lineHeightBase400,
  },
};

export type IAccordionStyles = ReturnType<typeof useAccordionStyles>;

export const useAccordionStyles = ({ appearance, size }: IAccordionStyleOptions) =>
  useMemo(() => {
    const metrics = SIZE_METRICS[size];

    const root = css({
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      width: '100%',
      boxSizing: 'border-box',
      fontFamily: tokens.fontFamilyBase,
      fontSize: metrics.fontSize,
      lineHeight: metrics.lineHeight,
      color: tokens.colorNeutralForeground1,
    });

    const item = css({
      position: 'relative',
      boxSizing: 'border-box',
      backgroundColor: 'transparent',
      border: 'none',
      borderRadius: 0,
      boxShadow: 'none',
      overflow: 'hidden',
      transitionProperty: 'background-color',
      transitionDuration: tokens.durationNormal,
      transitionTimingFunction: tokens.curveEasyEase,
      // Hairline separators: top edge, between rows, and bottom edge.
      ...(appearance === 'card'
        ? {
            '&:first-child': {
              borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
            },
            '& + &': {
              borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
            },
            '&:last-child': {
              borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
            },
          }
        : {}),
    });

    const itemExpanded = css({
      backgroundColor: 'transparent',
    });

    const itemDisabled = css({
      opacity: 0.6,
    });

    const heading = css({
      margin: 0,
      padding: 0,
      fontSize: 'inherit',
      fontWeight: 'inherit',
      lineHeight: 'inherit',
    });

    const button = css({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacingHorizontalS,
      width: '100%',
      boxSizing: 'border-box',
      margin: 0,
      paddingBlock: metrics.headerPaddingBlock,
      paddingInline: metrics.headerPaddingInline,
      border: 'none',
      borderRadius: 0,
      backgroundColor: 'transparent',
      color: 'inherit',
      fontFamily: 'inherit',
      fontSize: 'inherit',
      fontWeight: tokens.fontWeightRegular,
      lineHeight: 'inherit',
      textAlign: 'start',
      cursor: 'pointer',
      transitionProperty: 'background-color, color',
      transitionDuration: tokens.durationFast,
      transitionTimingFunction: tokens.curveEasyEase,
      '&:hover': {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
      '&:active': {
        backgroundColor: tokens.colorNeutralBackground1Pressed,
      },
      '&:focus-visible': {
        outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: `-${tokens.strokeWidthThick}`,
      },
      '&:disabled': {
        cursor: 'not-allowed',
        backgroundColor: 'transparent',
        color: tokens.colorNeutralForegroundDisabled,
      },
    });

    const buttonLabel = css({
      display: 'flex',
      alignItems: 'center',
      gap: tokens.spacingHorizontalS,
      minWidth: 0,
      flexGrow: 1,
    });

    const buttonIcon = css({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      fontSize: tokens.fontSizeBase400,
      lineHeight: 1,
      color: tokens.colorNeutralForeground2,
      transform: 'rotate(-90deg)',
      transitionProperty: 'transform, color',
      transitionDuration: tokens.durationNormal,
      transitionTimingFunction: tokens.curveEasyEase,
    });

    const buttonIconExpanded = css({
      color: tokens.colorNeutralForeground2,
      transform: 'rotate(0deg)',
    });

    const panel = css({
      boxSizing: 'border-box',
      paddingBlock: metrics.panelPaddingBlock,
      paddingInline: metrics.panelPaddingInline,
      borderTop: 'none',
      color: tokens.colorNeutralForeground2,
      overflowWrap: 'break-word',
    });

    const panelInner = css({
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.spacingVerticalS,
    });

    return {
      root,
      item,
      itemExpanded,
      itemDisabled,
      heading,
      button,
      buttonLabel,
      buttonIcon,
      buttonIconExpanded,
      panel,
      panelInner,
    };
  }, [appearance, size]);
