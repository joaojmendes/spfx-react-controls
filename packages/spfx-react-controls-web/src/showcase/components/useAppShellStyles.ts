import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useAppShellStyles = () => {
  return useMemo(
    () => ({
      root: css({
        display: 'flex',
        width: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }),
      content: css({
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
      }),
      topBar: css({
        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
        backgroundColor: tokens.colorNeutralBackground1,
      }),
      main: css({
        flexGrow: 1,
        minHeight: 0,
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        backgroundColor: tokens.colorNeutralBackground2,
      }),
      footer: css({
        flexShrink: 0,
        paddingTop: tokens.spacingVerticalM,
        backgroundColor: tokens.colorNeutralBackground2,
        borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
        opacity: 0.85,
      }),
    }),
    []
  );
};
