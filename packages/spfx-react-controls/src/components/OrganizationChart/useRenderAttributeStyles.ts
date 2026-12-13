// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useRenderAttributeStyles = (): Record<string, string> => {
  return {
    infoLabel: css({
      marginLeft: '4px',
    }),

    valueContainer: css({
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'center',
      paddingLeft: '20px',
      minHeight: 'fit-content',
      minWidth: 0,
      maxWidth: '100%',
      overflow: 'visible',

      '& > *': {
        maxWidth: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        lineHeight: '1.4',
        minHeight: 'fit-content',
      },

      '& a, & [role="img"], & [data-testid*="badge"]': {
        whiteSpace: 'normal',
        wordBreak: 'break-all',
        overflowWrap: 'break-word',
      },
    }),

    valueContainerMultiline: css({
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      paddingLeft: '20px',
      minHeight: '20px',
      minWidth: 0,
      maxWidth: '100%',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word',
    }),

    textContent: css({
      color: tokens.colorNeutralForeground1,
      maxWidth: '100% !important',
      overflow: 'hidden !important',
      textOverflow: 'ellipsis !important',
      whiteSpace: 'nowrap !important',
      display: 'block !important',
      minWidth: '0 !important',
    }),

    textContentMultiline: css({
      color: tokens.colorNeutralForeground1,
      maxWidth: '100%',
      wordBreak: 'break-word',
      overflowWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      display: 'block',
    }),
  };
};