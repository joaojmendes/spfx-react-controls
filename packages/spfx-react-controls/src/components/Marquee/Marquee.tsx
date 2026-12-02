import React, { memo, useMemo } from 'react';
import { mergeClasses, tokens } from '@fluentui/react-components';
import type { IMarqueeProps } from './IMarqueeProps';
import { useMarqueeStyles } from './useMarqueeStyles';

const DEFAULT_REPEAT = 4;
const DEFAULT_DURATION = 100_000;
const DEFAULT_GAP = 'spacingHorizontalM';
const DEFAULT_FADE_SIZE = '5%';

export const Marquee: React.FC<IMarqueeProps> = memo(
  ({
    children,
    orientation = 'horizontal',
    reverse = false,
    pauseOnHover = false,
    repeat = DEFAULT_REPEAT,
    duration = DEFAULT_DURATION,
    gap = DEFAULT_GAP,
    fadeEdges = true,
    fadeEdgeColor = tokens.colorNeutralBackground1,
    fadeEdgeSize = DEFAULT_FADE_SIZE,
    className,
    style,
  }) => {
    const styles = useMarqueeStyles(
      orientation,
      reverse,
      pauseOnHover,
      repeat,
      duration,
      gap,
      fadeEdges,
      fadeEdgeColor,
      fadeEdgeSize,
    );

    const groups = useMemo(
      () =>
        Array.from({ length: repeat }, (_, i) => (
          <div key={i} className={styles.group} {...(i > 0 ? { 'aria-hidden': true } : {})}>
            {children}
          </div>
        )),
      [repeat, children, styles.group],
    );

    return (
      <div
        className={mergeClasses(styles.root, className)}
        style={style}
        role="marquee"
        aria-live="off"
      >
        <div className={styles.content}>{groups}</div>
      </div>
    );
  },
);

Marquee.displayName = 'Marquee';
