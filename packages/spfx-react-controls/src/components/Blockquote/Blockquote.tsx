import React, { memo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { IBlockquoteProps } from './IBlockquoteProps';
import { useBlockquoteStyles } from './useBlockquoteStyles';

const DEFAULT_ICON_SIZE = 48;
const DEFAULT_COLOR = 'brand';
const DEFAULT_RADIUS = 'medium';

export const Blockquote: React.FC<IBlockquoteProps> = memo(
  ({
    icon,
    iconSize = DEFAULT_ICON_SIZE,
    color = DEFAULT_COLOR,
    radius = DEFAULT_RADIUS,
    cite,
    className,
    style,
    children,
  }) => {
    const styles = useBlockquoteStyles(color, radius, iconSize);

    return (
      <blockquote
        className={mergeClasses(styles.root, className)}
        style={style}
        role="blockquote"
      >
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
        {cite && <cite className={styles.cite}>{cite}</cite>}
      </blockquote>
    );
  },
);

Blockquote.displayName = 'Blockquote';
