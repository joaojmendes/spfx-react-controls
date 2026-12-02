import * as React from 'react';
import type { HeatMapWeekLabelsProps } from './HeatMap.types';
import { useHeatMapStyles } from './useHeatMapStyles';

export function HeatMapWeekLabels({
  labels,
  topPadding,
  cellPitch,
  rectSize,
  leftPadding,
}: HeatMapWeekLabelsProps): React.ReactElement | null {
  const styles = useHeatMapStyles();
  if (labels === false) return null;

  return (
    <g aria-hidden="true" data-heatmap-week-labels="true">
      {labels.slice(0, 7).map((label, row) => (
        <text
          key={`${label}-${row}`}
          x={leftPadding / 2}
          y={topPadding + row * cellPitch + rectSize}
          textAnchor="middle"
          className={styles.label}
        >
          {label}
        </text>
      ))}
    </g>
  );
}
