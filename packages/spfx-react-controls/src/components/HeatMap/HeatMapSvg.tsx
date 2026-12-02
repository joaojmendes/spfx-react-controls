import * as React from 'react';
import { cx } from '@emotion/css';
import { HeatMapDayCell } from './HeatMapDayCell';
import { HeatMapLegend } from './HeatMapLegend';
import { HeatMapMonthLabels } from './HeatMapMonthLabels';
import type { HeatMapDay, HeatMapSvgProps } from './HeatMap.types';
import { HeatMapWeekLabels } from './HeatMapWeekLabels';
import { getDefaultHeatMapDayLabel, resolveHeatMapColor } from './heatMapUtils';
import { useHeatMapStyles } from './useHeatMapStyles';

const isStringArray = (value: React.ReactNode | readonly string[]): value is readonly string[] =>
  Array.isArray(value);

const getDefaultTooltipContent = (day: HeatMapDay, locale?: string): React.ReactNode => {
  if (day.content !== undefined) {
    return isStringArray(day.content) ? day.content.join(' ') : day.content;
  }
  return getDefaultHeatMapDayLabel(day, locale);
};

export const HeatMapSvg = React.forwardRef<SVGSVGElement, HeatMapSvgProps>(function HeatMapSvg(
  {
    model,
    rectSize,
    legendCellSize,
    space,
    weekLabels,
    rectProps,
    legendProps,
    rectRender,
    legendRender,
    showTooltip,
    getTooltipContent,
    getDayAriaLabel,
    onDayClick,
    onDayActivate,
    ariaLabel,
    locale,
    height,
    svgProps,
  },
  forwardedRef,
) {
  const styles = useHeatMapStyles();
  const {
    className,
    role,
    style,
    viewBox,
    'aria-label': svgAriaLabel,
    ...nativeSvgProps
  } = svgProps ?? {};
  const { layout } = model;

  return (
    <svg
      {...nativeSvgProps}
      ref={forwardedRef}
      width={layout.width}
      height={height ?? layout.height}
      viewBox={viewBox ?? `0 0 ${layout.width} ${layout.height}`}
      role={role ?? 'img'}
      aria-label={svgAriaLabel ?? ariaLabel}
      className={cx(styles.svg, className)}
      style={style}
      data-heatmap="true"
    >
      <title>{svgAriaLabel ?? ariaLabel}</title>

      <HeatMapWeekLabels
        labels={weekLabels}
        topPadding={layout.topPadding}
        cellPitch={layout.cellPitch}
        rectSize={rectSize}
        leftPadding={layout.leftPadding}
      />
      <HeatMapMonthLabels
        markers={model.months}
        leftPadding={layout.leftPadding}
        cellPitch={layout.cellPitch}
        y={layout.monthLabelY}
      />

      <g data-heatmap-days="true">
        {model.days.map((day) => {
          const tooltipContent = getTooltipContent
            ? getTooltipContent(day)
            : getDefaultTooltipContent(day, locale);

          return (
            <HeatMapDayCell
              key={day.date}
              day={day}
              x={layout.leftPadding + day.column * layout.cellPitch}
              y={layout.topPadding + day.row * layout.cellPitch}
              size={rectSize}
              fill={resolveHeatMapColor(
                day.count,
                day.hasValue,
                model.panelColors,
                model.thresholds,
              )}
              rectProps={rectProps}
              rectRender={rectRender}
              showTooltip={showTooltip}
              tooltipContent={tooltipContent}
              ariaLabel={getDayAriaLabel?.(day) ?? getDefaultHeatMapDayLabel(day, locale)}
              onDayClick={onDayClick}
              onDayActivate={onDayActivate}
            />
          );
        })}
      </g>

      {layout.legendY !== undefined && (
        <HeatMapLegend
          panelColors={model.panelColors}
          thresholds={model.thresholds}
          x={layout.leftPadding}
          y={layout.legendY}
          cellSize={legendCellSize}
          space={space}
          rectProps={legendProps}
          render={legendRender}
        />
      )}
    </svg>
  );
});
