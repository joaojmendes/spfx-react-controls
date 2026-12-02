import * as React from 'react';
import { DEFAULT_HEAT_MAP_PANEL_COLORS } from './heatMapConstants';
import type {
  HeatMapModel,
  HeatMapMonthPlacement,
  HeatMapPanelColors,
  HeatMapValue,
} from './HeatMap.types';
import {
  buildHeatMapLayout,
  createHeatMapDays,
  createHeatMapMonthMarkers,
  getHeatMapStartOfWeek,
  getHeatMapThresholds,
  isValidHeatMapDate,
  normalizeHeatMapData,
  normalizeHeatMapPanelColors,
} from './heatMapUtils';

export interface UseHeatMapModelOptions {
  value: readonly HeatMapValue[];
  startDate: Date;
  endDate?: Date;
  width: number;
  rectSize: number;
  legendCellSize: number;
  space: number;
  monthPlacement: HeatMapMonthPlacement;
  weekLabels: readonly string[] | false;
  monthLabels: readonly string[] | false;
  panelColors?: HeatMapPanelColors;
}

export function useHeatMapModel(options: UseHeatMapModelOptions): HeatMapModel {
  return React.useMemo(() => {
    const validStartDate = isValidHeatMapDate(options.startDate) ? options.startDate : new Date();
    const startDate = getHeatMapStartOfWeek(validStartDate);
    const candidateEndDate = options.endDate && isValidHeatMapDate(options.endDate)
      ? new Date(options.endDate.getFullYear(), options.endDate.getMonth(), options.endDate.getDate())
      : undefined;
    const endDate = candidateEndDate && candidateEndDate >= startDate
      ? candidateEndDate
      : undefined;
    const data = normalizeHeatMapData(options.value);
    const maxCount = Math.max(0, ...options.value.map((item) => item.count));
    const panelColors = normalizeHeatMapPanelColors(
      options.panelColors ?? DEFAULT_HEAT_MAP_PANEL_COLORS,
      maxCount,
    );
    const thresholds = getHeatMapThresholds(panelColors);
    const layout = buildHeatMapLayout({
      width: options.width,
      rectSize: options.rectSize,
      legendCellSize: options.legendCellSize,
      space: options.space,
      monthPlacement: options.monthPlacement,
      showWeekLabels: options.weekLabels !== false,
      showMonthLabels: options.monthLabels !== false,
      startDate,
      endDate,
    });

    return {
      layout,
      panelColors,
      thresholds,
      days: createHeatMapDays({
        startDate,
        endDate,
        columnCount: layout.columnCount,
        data,
      }),
      months: createHeatMapMonthMarkers({
        startDate,
        endDate,
        columnCount: layout.columnCount,
        monthLabels: options.monthLabels,
      }),
    };
  }, [
    options.endDate,
    options.legendCellSize,
    options.monthLabels,
    options.monthPlacement,
    options.panelColors,
    options.rectSize,
    options.space,
    options.startDate,
    options.value,
    options.weekLabels,
    options.width,
  ]);
}
