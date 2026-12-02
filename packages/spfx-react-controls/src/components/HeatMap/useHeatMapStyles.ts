import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface HeatMapStyles {
  root: string;
  scrollArea: string;
  svg: string;
  label: string;
  cell: string;
  interactiveCell: string;
  legendCell: string;
}

const styles: HeatMapStyles = {
  root: css({
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
  }),
  scrollArea: css({
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    overflowX: 'auto',
    overflowY: 'hidden',
    overscrollBehaviorInline: 'contain',
    scrollbarWidth: 'thin',
    scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground2}`,
    '&::-webkit-scrollbar': { height: tokens.spacingVerticalS },
    '&::-webkit-scrollbar-track': {
      backgroundColor: tokens.colorNeutralBackground2,
      borderRadius: tokens.borderRadiusCircular,
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: tokens.colorBrandBackground,
      borderRadius: tokens.borderRadiusCircular,
    },
    '&::-webkit-scrollbar-thumb:hover': { backgroundColor: tokens.colorBrandBackgroundHover },
  }),
  svg: css({
    display: 'block',
    maxWidth: 'none',
    color: tokens.colorNeutralForeground2,
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase100,
    userSelect: 'none',
  }),
  label: css({
    fill: 'currentColor',
    fontSize: 'inherit',
    pointerEvents: 'none',
  }),
  cell: css({
    display: 'block',
    outline: 'none !important',
    shapeRendering: 'geometricPrecision',
    paintOrder: 'stroke fill',
    transitionProperty: 'fill, stroke, opacity',
    transitionDuration: tokens.durationFaster,
    transitionTimingFunction: tokens.curveEasyEase,
    '&:hover': {
      stroke: tokens.colorBrandStroke1,
      strokeWidth: tokens.strokeWidthThin,
    },
    '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0s' },
  }),
  interactiveCell: css({
    cursor: 'pointer',
    '&:focus': {
      outline: 'none !important',
    },
    '&:focus-visible': {
      outline: 'none !important',
      stroke: tokens.colorBrandStroke1,
      strokeWidth: tokens.strokeWidthThin,
    },
    '@media (forced-colors: active)': {
      '&:focus-visible': {
        stroke: 'Highlight',
      },
    },
  }),
  legendCell: css({
    pointerEvents: 'none',
    shapeRendering: 'geometricPrecision',
  }),
};

export const useHeatMapStyles = (): HeatMapStyles => styles;
