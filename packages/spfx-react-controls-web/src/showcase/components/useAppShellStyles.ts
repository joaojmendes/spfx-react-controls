import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

// Thin, neutral-colored scrollbars for the main showcase scroll container on
// every host (web uses index.css; SPFx hosts rely on this and the injected
// host styles). No scrollbar-width/scrollbar-color: Chrome ignores
// ::-webkit-scrollbar rules when the standard properties are set.
const shellScrollbarStyles = {
  '&::-webkit-scrollbar': { width: '6px', height: '6px' },
  '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: tokens.colorNeutralForeground3,
    backgroundClip: 'padding-box',
    border: '1px solid transparent',
    borderRadius: tokens.borderRadiusCircular,
  },
  '&::-webkit-scrollbar-thumb:hover': { backgroundColor: tokens.colorNeutralForeground1 },
  '&::-webkit-scrollbar-thumb:active': { backgroundColor: tokens.colorNeutralForeground1 },
};

// Scroll-edge affordance for overlay scrollbars (macOS): a soft shadow at the
// visible top/bottom edge signals "more content", using the local/scroll
// background trick so each shadow hides itself when scrolled to that edge.
// Cover layers must match the container background (colorNeutralBackground2).
const shellScrollShadowStyles = {
  backgroundImage: [
    `linear-gradient(${tokens.colorNeutralBackground2} 30%, rgba(0, 0, 0, 0))`,
    `linear-gradient(rgba(0, 0, 0, 0), ${tokens.colorNeutralBackground2} 70%)`,
    'radial-gradient(farthest-side at 50% 0, rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0))',
    'radial-gradient(farthest-side at 50% 100%, rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0))',
  ].join(', '),
  backgroundRepeat: 'no-repeat',
  backgroundSize: '100% 32px, 100% 32px, 100% 10px, 100% 10px',
  backgroundAttachment: 'local, local, scroll, scroll',
};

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
        ...shellScrollbarStyles,
        ...shellScrollShadowStyles,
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
