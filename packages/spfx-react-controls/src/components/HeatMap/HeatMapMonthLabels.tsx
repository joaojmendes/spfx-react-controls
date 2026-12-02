import * as React from 'react';
import type { HeatMapMonthLabelsProps } from './HeatMap.types';
import { useHeatMapStyles } from './useHeatMapStyles';

export function HeatMapMonthLabels({
  markers,
  leftPadding,
  cellPitch,
  y,
}: HeatMapMonthLabelsProps): React.ReactElement | null {
  const styles = useHeatMapStyles();
  if (markers.length === 0) return null;

  return (
    <g aria-hidden="true" data-heatmap-month-labels="true">
      {markers.map((marker) => (
        <text
          key={`${marker.date.getFullYear()}-${marker.date.getMonth()}-${marker.column}`}
          x={leftPadding + marker.column * cellPitch}
          y={y}
          textAnchor="start"
          className={styles.label}
        >
          {marker.label}
        </text>
      ))}
    </g>
  );
}
