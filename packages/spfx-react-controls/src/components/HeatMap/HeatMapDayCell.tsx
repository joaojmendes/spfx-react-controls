import * as React from 'react';
import { cx } from '@emotion/css';
import { Tooltip } from '@fluentui/react-components';
import type { HeatMapDayCellProps } from './HeatMap.types';
import { useHeatMapStyles } from './useHeatMapStyles';

interface HeatMapDayDataAttributes {
  'data-heatmap-day': string;
  'data-count': number;
  'data-row': number;
  'data-column': number;
}

export function HeatMapDayCell({
  day,
  x,
  y,
  size,
  fill,
  rectProps,
  rectRender,
  showTooltip,
  tooltipContent,
  ariaLabel,
  onDayClick,
  onDayActivate,
}: HeatMapDayCellProps): React.ReactElement {
  const styles = useHeatMapStyles();
  const {
    className,
    onClick: onRectClick,
    onKeyDown: onRectKeyDown,
    role,
    style,
    tabIndex,
    ...nativeRectProps
  } = rectProps ?? {};
  const isInteractive = Boolean(onDayClick || onDayActivate);
  const hasClickHandler = Boolean(onRectClick || isInteractive);

  const handleClick = React.useCallback(
    (event: React.MouseEvent<SVGRectElement>): void => {
      onRectClick?.(event);
      if (event.defaultPrevented) return;
      onDayClick?.(day, event);
      onDayActivate?.(day, event);
    },
    [day, onDayActivate, onDayClick, onRectClick],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<SVGRectElement>): void => {
      onRectKeyDown?.(event);
      if (event.defaultPrevented || !onDayActivate) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onDayActivate(day, event);
      }
    },
    [day, onDayActivate, onRectKeyDown],
  );

  const dayProps: React.SVGProps<SVGRectElement> & HeatMapDayDataAttributes = {
    ...nativeRectProps,
    x,
    y,
    width: size,
    height: size,
    fill,
    role: role ?? (isInteractive ? 'button' : undefined),
    tabIndex: tabIndex ?? (isInteractive ? 0 : undefined),
    className: cx(styles.cell, isInteractive && styles.interactiveCell, className),
    style,
    'aria-label': nativeRectProps['aria-label'] ?? ariaLabel,
    'data-heatmap-day': day.date,
    'data-count': day.count,
    'data-row': day.row,
    'data-column': day.column,
    onClick: hasClickHandler ? handleClick : undefined,
    onKeyDown: onDayActivate ? handleKeyDown : onRectKeyDown,
  };
  const renderedDay = rectRender?.(dayProps, day);
  const dayElement = renderedDay && React.isValidElement(renderedDay)
    ? renderedDay
    : <rect {...dayProps} />;

  if (!showTooltip || tooltipContent === null || tooltipContent === undefined) {
    return dayElement;
  }

  const fluentTooltipContent = typeof tooltipContent === 'boolean'
    ? String(tooltipContent)
    : tooltipContent;

  return (
    <Tooltip content={fluentTooltipContent} relationship="description">
      {dayElement}
    </Tooltip>
  );
}
