import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface ISpoilerStyleOptions {
  maxHeight: number;
  expanded: boolean;
  contentHeight: number;
  hasSpoiler: boolean;
  transitionDuration: number;
}

export const useSpoilerStyles = (options: ISpoilerStyleOptions) => {
  const { maxHeight, expanded, contentHeight, hasSpoiler, transitionDuration } = options;

  return useMemo(() => {
    const root = css({
      position: 'relative',
      ...(hasSpoiler && { marginBottom: 28 }),
    });

    const content = css({
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      maxHeight: expanded ? (contentHeight > 0 ? contentHeight : undefined) : maxHeight,
      transition: `max-height ${transitionDuration}ms ease`,
    });

    const control = css({
      position: 'absolute',
      insetInlineStart: 0,
      top: '100%',
      height: 28,
      padding: 0,
      fontWeight: Number(tokens.fontWeightSemibold),
    });

    return { root, content, control };
  }, [maxHeight, expanded, contentHeight, hasSpoiler, transitionDuration]);
};
