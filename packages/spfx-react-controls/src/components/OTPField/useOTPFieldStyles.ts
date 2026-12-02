import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IOTPFieldStyles {
  root: string;
  inputGroup: string;
  input: string;
  inputSmall: string;
  inputMedium: string;
  inputLarge: string;
  inputFilled: string;
  inputActive: string;
  inputDisabled: string;
  inputError: string;
  inputSuccess: string;
  inputWarning: string;
  separator: string;
  label: string;
  message: string;
  messageError: string;
  messageWarning: string;
  messageInfo: string;
  messageSuccess: string;
}

export const useOTPFieldStyles = (gap: number): IOTPFieldStyles => {
  return useMemo(
    () => ({
      root: css({
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalXS,
      }),

      inputGroup: css({
        display: 'flex',
        alignItems: 'center',
        gap,
      }),

      input: css({
        textAlign: 'center',
        fontFamily: tokens.fontFamilyBase,
        fontWeight: Number(tokens.fontWeightSemibold),
        color: tokens.colorNeutralForeground1,
        backgroundColor: tokens.colorNeutralBackground1,
        border: `1px solid ${tokens.colorNeutralStroke1}`,
        borderRadius: tokens.borderRadiusMedium,
        outline: 'none',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        caretColor: tokens.colorBrandForeground1,
        '&::placeholder': {
          color: tokens.colorNeutralForeground4,
        },
        '&:hover:not(:disabled)': {
          borderColor: tokens.colorBrandStroke1,
        },
        '&:focus': {
          borderColor: tokens.colorBrandStroke1,
          boxShadow: `0 0 0 2px ${tokens.colorBrandBackground2}`,
        },
      }),

      inputSmall: css({
        width: 32,
        height: 32,
        fontSize: tokens.fontSizeBase300,
      }),

      inputMedium: css({
        width: 40,
        height: 40,
        fontSize: tokens.fontSizeBase400,
      }),

      inputLarge: css({
        width: 48,
        height: 48,
        fontSize: tokens.fontSizeBase500,
      }),

      inputFilled: css({
        borderColor: tokens.colorBrandStroke1,
      }),

      inputActive: css({
        borderColor: tokens.colorBrandStroke1,
        boxShadow: `0 0 0 2px ${tokens.colorBrandBackground2}`,
      }),

      inputDisabled: css({
        backgroundColor: tokens.colorNeutralBackgroundDisabled,
        borderColor: tokens.colorNeutralStrokeDisabled,
        color: tokens.colorNeutralForegroundDisabled,
        cursor: 'not-allowed',
      }),

      inputError: css({
        borderColor: tokens.colorPaletteRedBorder2,
        '&:focus': {
          borderColor: tokens.colorPaletteRedBorder2,
          boxShadow: `0 0 0 2px ${tokens.colorPaletteRedBackground2}`,
        },
      }),

      inputSuccess: css({
        borderColor: tokens.colorPaletteGreenBorder2,
        '&:focus': {
          borderColor: tokens.colorPaletteGreenBorder2,
          boxShadow: `0 0 0 2px ${tokens.colorPaletteGreenBackground2}`,
        },
      }),

      inputWarning: css({
        borderColor: tokens.colorPaletteYellowBorder2,
        '&:focus': {
          borderColor: tokens.colorPaletteYellowBorder2,
          boxShadow: `0 0 0 2px ${tokens.colorPaletteYellowBackground2}`,
        },
      }),

      separator: css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: tokens.colorNeutralForeground3,
        fontSize: tokens.fontSizeBase400,
        fontWeight: Number(tokens.fontWeightSemibold),
        userSelect: 'none',
        flexShrink: 0,
        width: 12,
      }),

      label: css({
        fontSize: tokens.fontSizeBase300,
        fontWeight: Number(tokens.fontWeightSemibold),
        color: tokens.colorNeutralForeground1,
        fontFamily: tokens.fontFamilyBase,
      }),

      message: css({
        fontSize: tokens.fontSizeBase200,
        fontFamily: tokens.fontFamilyBase,
      }),

      messageError: css({
        color: tokens.colorPaletteRedForeground1,
      }),

      messageWarning: css({
        color: tokens.colorPaletteYellowForeground2,
      }),

      messageInfo: css({
        color: tokens.colorNeutralForeground3,
      }),

      messageSuccess: css({
        color: tokens.colorPaletteGreenForeground1,
      }),
    }),
    [gap],
  );
};
