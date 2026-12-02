import React, { useCallback, useRef, useState, useEffect } from 'react';
import { Link, mergeClasses } from '@fluentui/react-components';
import { ISpoilerProps } from './ISpoilerProps';
import { useSpoilerStyles } from './useSpoilerStyles';

const useElementHeight = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry.contentRect.height);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, height };
};

export const Spoiler: React.FC<ISpoilerProps> = React.memo(
  ({
    children,
    maxHeight = 100,
    showLabel,
    hideLabel,
    defaultExpanded = false,
    expanded: controlledExpanded,
    onExpandedChange,
    transitionDuration = 200,
    showAriaLabel,
    hideAriaLabel,
    controlRef,
    className,
    style,
  }) => {
    const [id] = useState(() => `spoiler-${Math.random().toString(36).slice(2, 9)}`);
    const regionId = `${id}-region`;
    const { ref: contentRef, height: contentHeight } = useElementHeight();

    const isControlled = controlledExpanded !== undefined;
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const expanded = isControlled ? controlledExpanded : internalExpanded;

    const hasSpoiler = maxHeight < contentHeight;

    const styles = useSpoilerStyles({
      maxHeight,
      expanded,
      contentHeight,
      hasSpoiler,
      transitionDuration,
    });

    const handleToggle = useCallback(() => {
      const next = !expanded;
      if (!isControlled) setInternalExpanded(next);
      onExpandedChange?.(next);
    }, [expanded, isControlled, onExpandedChange]);

    const ariaLabel = expanded ? hideAriaLabel : showAriaLabel;

    return (
      <div
        id={id}
        className={mergeClasses(styles.root, className)}
        style={style}
      >
        {hasSpoiler && (
          <Link
            ref={controlRef}
            className={styles.control}
            onClick={handleToggle}
            {...{ 'aria-expanded': expanded }}
            aria-controls={regionId}
            {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}
          >
            {expanded ? hideLabel : showLabel}
          </Link>
        )}
        <div
          className={styles.content}
          role="region"
          id={regionId}
        >
          <div ref={contentRef}>{children}</div>
        </div>
      </div>
    );
  },
);

Spoiler.displayName = 'Spoiler';
