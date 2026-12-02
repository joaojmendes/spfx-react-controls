import React from 'react';
import { Text, mergeClasses } from '@fluentui/react-components';
import { ITimelineItemProps } from './ITimelineProps';
import { useTimelineItemStyles } from './useTimelineItemStyles';

/** @internal Props injected by the Timeline parent */
export interface ITimelineItemInternalProps extends ITimelineItemProps {
  __active?: boolean;
  __lineActive?: boolean;
  __align?: 'left' | 'right';
  __bulletSize?: number;
  __lineWidth?: number;
  __bulletAppearance?: 'filled' | 'outline';
  __color?: string;
  __isFirst?: boolean;
  __isLast?: boolean;
}

export const TimelineItem: React.FC<ITimelineItemInternalProps> = React.memo(
  ({
    title,
    children,
    bullet,
    color,
    lineVariant = 'solid',
    bulletAppearance,
    active,
    lineActive,
    __active,
    __lineActive,
    __align = 'left',
    __bulletSize = 16,
    __lineWidth = 2,
    __bulletAppearance = 'filled',
    __color,
    __isFirst = false,
    __isLast = false,
    className,
    style,
  }) => {
    const isActive = active ?? __active ?? false;
    const isLineActive = lineActive ?? __lineActive ?? false;
    const itemColor = color || __color;

    const styles = useTimelineItemStyles({
      bulletSize: __bulletSize,
      lineWidth: __lineWidth,
      align: __align,
      active: isActive,
      lineActive: isLineActive,
      isLast: __isLast,
      isFirst: __isFirst,
      color: itemColor,
      lineVariant,
      bulletAppearance: bulletAppearance ?? __bulletAppearance,
      hasBulletContent: !!bullet,
    });

    return (
      <div className={mergeClasses(styles.item, className)} style={style}>
        <div className={styles.bullet}>{bullet}</div>
        <div className={styles.body}>
          {title && (
            <Text block weight="semibold" size={300} className={styles.title}>
              {title}
            </Text>
          )}
          {children}
        </div>
      </div>
    );
  },
);

TimelineItem.displayName = 'TimelineItem';
