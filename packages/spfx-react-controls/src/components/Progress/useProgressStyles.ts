import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

interface IProgressStyles {
  header: string;
  actions: string;
  icon: string;
  detail: string;
  liveRegion: string;
}

export function useProgressStyles(): IProgressStyles {
  return {
    header: css({ flexShrink: 0 }),
    actions: css({ minHeight: 0 }),
    icon: css({
      flexShrink: 0,
      width: tokens.lineHeightBase300,
      height: tokens.lineHeightBase300,
    }),
    detail: css({ overflowWrap: 'anywhere' }),
    liveRegion: css({
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
    }),
  };
}
