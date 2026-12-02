import React, { Children, cloneElement } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { ITimelineProps, ITimelineItemProps } from './ITimelineProps';
import { useTimelineStyles } from './useTimelineStyles';
import { TimelineItem } from './TimelineItem';

const TimelineBase: React.FC<ITimelineProps> = React.memo(
  ({
    children,
    active = -1,
    color,
    bulletSize = 16,
    lineWidth = 2,
    bulletAppearance = 'filled',
    align = 'left',
    reverseActive = false,
    className,
    style,
  }) => {
    const styles = useTimelineStyles({ bulletSize, lineWidth, align });

    const items = Children.toArray(children);

    const clonedItems = items.map((child, index) => {
      if (!React.isValidElement(child)) return child;

      const childProps = child.props as Record<string, unknown>;
      const isActive = reverseActive
        ? active >= items.length - index - 1
        : active >= index;
      const isLineActive = reverseActive
        ? active >= items.length - index - 1
        : active - 1 >= index;

      return cloneElement(child as React.ReactElement<Record<string, unknown>>, {
        __active: childProps.active !== undefined ? childProps.active : isActive,
        __lineActive: childProps.lineActive !== undefined ? childProps.lineActive : isLineActive,
        __align: align,
        __bulletSize: bulletSize,
        __lineWidth: lineWidth,
        __bulletAppearance: bulletAppearance,
        __color: color,
        __isFirst: index === 0,
        __isLast: index === items.length - 1,
      });
    });

    return (
      <div className={mergeClasses(styles.root, className)} style={style}>
        {clonedItems}
      </div>
    );
  },
);

TimelineBase.displayName = 'Timeline';

export const Timeline = Object.assign(TimelineBase, {
  Item: TimelineItem as unknown as React.FC<ITimelineItemProps>,
});
