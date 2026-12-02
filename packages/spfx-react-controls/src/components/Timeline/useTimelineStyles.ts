import { useMemo } from 'react';
import { css } from '@emotion/css';

export interface ITimelineStyleOptions {
  bulletSize: number;
  lineWidth: number;
  align: 'left' | 'right';
}

export const useTimelineStyles = ({ bulletSize, lineWidth, align }: ITimelineStyleOptions) =>
  useMemo(() => {
    const offset = bulletSize / 2 + lineWidth / 2;

    const root = css({
      position: 'relative',
      ...(align === 'left' && { paddingInlineStart: offset }),
      ...(align === 'right' && { paddingInlineEnd: offset }),
    });

    return { root };
  }, [bulletSize, lineWidth, align]);
