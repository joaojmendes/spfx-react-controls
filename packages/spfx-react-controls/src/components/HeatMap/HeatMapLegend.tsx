import * as React from 'react';
import { cx } from '@emotion/css';
import type { HeatMapLegendProps } from './HeatMap.types';
import { useHeatMapStyles } from './useHeatMapStyles';

interface HeatMapLegendDataAttributes {
  'data-heatmap-threshold': number;
}

export function HeatMapLegend({
  panelColors,
  thresholds,
  x,
  y,
  cellSize,
  space,
  rectProps,
  render,
}: HeatMapLegendProps): React.ReactElement | null {
  const styles = useHeatMapStyles();
  if (cellSize <= 0 || thresholds.length === 0) return null;

  const { className, style, ...nativeRectProps } = rectProps ?? {};

  return (
    <g aria-hidden="true" data-heatmap-legend="true">
      {thresholds.map((threshold, index) => {
        const legendProps: React.SVGProps<SVGRectElement> & HeatMapLegendDataAttributes = {
          ...nativeRectProps,
          x: x + index * (cellSize + space),
          y,
          width: cellSize,
          height: cellSize,
          fill: panelColors[threshold],
          className: cx(styles.legendCell, className),
          style,
          'data-heatmap-threshold': threshold,
        };
        const renderedLegend = render?.(legendProps, threshold);

        return (
          <React.Fragment key={threshold}>
            {render ? renderedLegend : <rect {...legendProps} />}
          </React.Fragment>
        );
      })}
    </g>
  );
}
