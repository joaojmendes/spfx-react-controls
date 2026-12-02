import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { DropzoneAppearance } from './IDropzoneProps';

export interface IDropzoneStyles {
  root: string;
  rootAccept: string;
  rootReject: string;
  rootDisabled: string;
  inner: string;
  loadingOverlay: string;
  fullScreen: string;
}

export const useDropzoneStyles = (
  appearance: DropzoneAppearance = 'outline',
  borderRadius?: string,
): IDropzoneStyles => {
  const resolvedRadius = borderRadius ?? tokens.borderRadiusMedium;

  return {
    root: css({
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: appearance === 'outline'
        ? `2px dashed ${tokens.colorNeutralStroke2}`
        : 'none',
      borderRadius: resolvedRadius,
      backgroundColor: appearance === 'filled'
        ? tokens.colorNeutralBackground3
        : tokens.colorNeutralBackground1,
      padding: tokens.spacingVerticalL + ' ' + tokens.spacingHorizontalL,
      cursor: 'pointer',
      userSelect: 'none',
      transition: 'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
      outline: 'none',
      '&:hover': {
        borderColor: appearance === 'outline' ? tokens.colorBrandStroke1 : undefined,
        backgroundColor: appearance === 'filled'
          ? tokens.colorNeutralBackground3Hover
          : tokens.colorNeutralBackground1Hover,
      },
      '&:focus-visible': {
        borderColor: tokens.colorBrandStroke1,
        boxShadow: `0 0 0 2px ${tokens.colorStrokeFocus2}`,
      },
    }),

    rootAccept: css({
      borderColor: tokens.colorPaletteGreenBorder1,
      backgroundColor: tokens.colorPaletteGreenBackground1,
      '&:hover': {
        borderColor: tokens.colorPaletteGreenBorder1,
        backgroundColor: tokens.colorPaletteGreenBackground1,
      },
    }),

    rootReject: css({
      borderColor: tokens.colorPaletteRedBorder1,
      backgroundColor: tokens.colorPaletteRedBackground1,
      '&:hover': {
        borderColor: tokens.colorPaletteRedBorder1,
        backgroundColor: tokens.colorPaletteRedBackground1,
      },
    }),

    rootDisabled: css({
      opacity: 0.5,
      cursor: 'default',
      pointerEvents: 'none',
    }),

    inner: css({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      pointerEvents: 'none',
    }),

    loadingOverlay: css({
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: tokens.colorNeutralBackgroundAlpha,
      borderRadius: resolvedRadius,
      zIndex: 1,
    }),

    fullScreen: css({
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: tokens.spacingVerticalXXXL + ' ' + tokens.spacingHorizontalXXXL,
      backgroundColor: tokens.colorNeutralBackgroundAlpha,
    }),
  };
};
