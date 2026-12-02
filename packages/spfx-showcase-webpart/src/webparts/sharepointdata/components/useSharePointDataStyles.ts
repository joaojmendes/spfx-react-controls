import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface ISharePointDataStyles {
  root: string;
  statusBar: string;
  description: string;
  messageBar: string;
  footer: string;
}

export const useSharePointDataStyles = (): ISharePointDataStyles =>
  useMemo(
    () => ({
      root: css({
        boxSizing: 'border-box',
        width: '100%',
        padding: tokens.spacingVerticalL,
        color: tokens.colorNeutralForeground1,
        backgroundColor: tokens.colorNeutralBackground1,
      }),
      statusBar: css({
        marginBottom: tokens.spacingVerticalM,
      }),
      description: css({
        display: 'block',
        maxWidth: '720px',
        lineHeight: '1.6',
        marginBottom: tokens.spacingVerticalL,
      }),
      messageBar: css({
        marginBottom: tokens.spacingVerticalL,
      }),
      footer: css({
        display: 'block',
        marginTop: tokens.spacingVerticalM,
        lineHeight: '1.6',
      }),
    }),
    [],
  );
