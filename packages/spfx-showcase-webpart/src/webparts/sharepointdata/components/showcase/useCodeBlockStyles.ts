import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface ICodeBlockStyles {
  wrapper: string;
  headerBar: string;
  codeBlock: string;
}

export const useCodeBlockStyles = (): ICodeBlockStyles =>
  useMemo(
    () => ({
      wrapper: css({
        marginTop: tokens.spacingVerticalS,
        overflow: 'hidden',
      }),
      headerBar: css({
        backgroundColor: tokens.colorNeutralBackground4,
        borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      }),
      codeBlock: css({
        margin: 0,
        padding: 16,
        overflowX: 'auto',
        backgroundColor: tokens.colorNeutralBackground3,
        fontSize: 13,
        lineHeight: 1.6,
        fontFamily: '"Cascadia Code", "Fira Code", Consolas, monospace',
        color: tokens.colorNeutralForeground1,
        whiteSpace: 'pre',
      }),
    }),
    [],
  );
