import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IProgressActionStyles {
  action: string;
  header: string;
  icon: string;
  successIcon: string;
  errorIcon: string;
  inactiveIcon: string;
  spinner: string;
  label: string;
  inactiveLabel: string;
  subActions: string;
  subActionLabel: string;
  errorMessage: string;
}

/**
 * Styles for a single action rendered by the `Progress` control.
 */
export const useProgressActionStyles = (): IProgressActionStyles =>
  useMemo(
    () => ({
      action: css({
        boxSizing: 'border-box',
        flexShrink: 0,
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
      }),

      header: css({
        width: '100%',
        minWidth: 0,
      }),

      icon: css({
        flex: '0 0 auto',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: tokens.spacingVerticalL,
        minWidth: tokens.spacingVerticalL,
        height: tokens.spacingVerticalL,
        lineHeight: 1,
      }),

      successIcon: css({
        color: tokens.colorPaletteGreenForeground1,
      }),

      errorIcon: css({
        color: tokens.colorPaletteRedForeground1,
      }),

      inactiveIcon: css({
        color: tokens.colorNeutralForegroundDisabled,
      }),

      spinner: css({
        color: tokens.colorBrandForeground1,
      }),

      label: css({
        flex: '1 1 auto',
        minWidth: 0,
        color: tokens.colorNeutralForeground1,
        overflowWrap: 'anywhere',
      }),

      inactiveLabel: css({
        color: tokens.colorNeutralForeground3,
      }),

      subActions: css({
        width: '100%',
        minWidth: 0,
        paddingLeft: `calc(${tokens.spacingVerticalL} + ${tokens.spacingHorizontalS})`,
      }),

      subActionLabel: css({
        color: tokens.colorNeutralForeground2,
        overflowWrap: 'anywhere',
      }),

      errorMessage: css({
        marginLeft: `calc(${tokens.spacingVerticalL} + ${tokens.spacingHorizontalS})`,
        color: tokens.colorPaletteRedForeground1,
        fontWeight: tokens.fontWeightSemibold,
        overflowWrap: 'anywhere',
      }),
    }),
    [],
  );
