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
        scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3} !important`,
        scrollbarWidth: 'thin',
        '& *': {
          scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3} !important`,
          scrollbarWidth: 'thin',
        },
        '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
          width: `${tokens.spacingHorizontalS} !important`,
          height: `${tokens.spacingHorizontalS} !important`,
        },
        '&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track': {
          backgroundColor: `${tokens.colorNeutralBackground3} !important`,
        },
        '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
          backgroundColor: `${tokens.colorBrandBackground} !important`,
          borderRadius: `${tokens.borderRadiusCircular} !important`,
        },
        '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
          backgroundColor: `${tokens.colorBrandBackgroundHover} !important`,
        },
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
        scrollbarGutter: 'stable',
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
