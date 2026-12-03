import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IProgressStyles {
  root: string;
  header: string;
  title: string;
  progressGroup: string;
  progressBar: string;
  percent: string;
  longRunningText: string;
  actionsContainer: string;
  actionsContainerScrollable: string;
}

/**
 * Styles for the `Progress` control.
 * Layout comes from the library `Stack`; this hook only owns the pieces that
 * need Fluent UI tokens (scroll container, typography colors, animations).
 */
export const useProgressStyles = (): IProgressStyles =>
  useMemo(
    () => ({
      root: css({
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        color: tokens.colorNeutralForeground1,
      }),

      header: css({
        flexShrink: 0,
        width: '100%',
        minWidth: 0,
      }),

      title: css({
        overflowWrap: 'anywhere',
      }),

      progressGroup: css({
        width: '100%',
        minWidth: 0,
      }),

      progressBar: css({
        width: '100%',
      }),

      percent: css({
        color: tokens.colorNeutralForeground2,
        fontVariantNumeric: 'tabular-nums',
      }),

      longRunningText: css({
        color: tokens.colorNeutralForeground3,
        fontStyle: 'italic',
        overflowWrap: 'anywhere',
      }),

      actionsContainer: css({
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
      }),

      actionsContainerScrollable: css({
        flexGrow: 1,
        minHeight: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
      }),
    }),
    [],
  );
