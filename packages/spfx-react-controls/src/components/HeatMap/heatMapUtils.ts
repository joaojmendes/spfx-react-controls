import {
  HEAT_MAP_EDGE_PADDING,
  HEAT_MAP_LABEL_BASELINE_OFFSET,
  HEAT_MAP_LEGEND_GAP,
  HEAT_MAP_MONTH_LABEL_GAP,
  HEAT_MAP_MONTH_LABEL_HEIGHT,
  HEAT_MAP_WEEK_LABEL_WIDTH,
} from './heatMapConstants';
import type {
  HeatMapDay,
  HeatMapLayout,
  HeatMapMonthMarker,
  HeatMapMonthPlacement,
  HeatMapPanelColors,
  HeatMapValue,
} from './HeatMap.types';

const DATE_ONLY_PATTERN = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/;

export const isValidHeatMapDate = (date: Date): boolean =>
  date instanceof Date && !Number.isNaN(date.getTime());

export function parseHeatMapDate(value: string | Date): Date | undefined {
  if (value instanceof Date) {
    return isValidHeatMapDate(value) ? new Date(value.getTime()) : undefined;
  }

  const match = value.match(DATE_ONLY_PATTERN);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);
    if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
      return date;
    }
    return undefined;
  }

  const date = new Date(value);
  return isValidHeatMapDate(date) ? date : undefined;
}

export function addHeatMapDays(date: Date, days: number): Date {
  const nextDate = new Date(date.getTime());
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

export function getHeatMapStartOfWeek(date: Date): Date {
  const startDate = new Date(date.getTime());
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - startDate.getDay());
  return startDate;
}

export function getHeatMapDateKey(date: Date): string {
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

export function differenceInHeatMapCalendarDays(start: Date, end: Date): number {
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.floor((endUtc - startUtc) / 86_400_000);
}

export function normalizeHeatMapData(
  value: readonly HeatMapValue[] = [],
): ReadonlyMap<string, HeatMapValue> {
  const result = new Map<string, HeatMapValue>();
  value.forEach((item) => {
    const parsedDate = parseHeatMapDate(item.date);
    if (!parsedDate) return;
    const date = getHeatMapDateKey(parsedDate);
    result.set(date, { ...item, date });
  });
  return result;
}

export function convertHeatMapPanelColors(
  colors: readonly string[],
  maxCount: number,
): Readonly<Record<number, string>> {
  if (colors.length === 0) return {};
  if (colors.length === 1) return { 0: colors[0] };

  const step = Math.max(1, Math.ceil(Math.max(0, maxCount) / (colors.length - 1)));
  return colors.reduce<Record<number, string>>((result, color, index) => {
    result[index * step] = color;
    return result;
  }, {});
}

export function normalizeHeatMapPanelColors(
  panelColors: HeatMapPanelColors,
  maxCount: number,
): Readonly<Record<number, string>> {
  if (isHeatMapColorArray(panelColors)) {
    return convertHeatMapPanelColors(panelColors, maxCount);
  }
  return Object.keys(panelColors).reduce<Record<number, string>>((result, key) => {
    const threshold = Number(key);
    if (Number.isFinite(threshold)) result[threshold] = panelColors[threshold];
    return result;
  }, {});
}

const isHeatMapColorArray = (
  panelColors: HeatMapPanelColors,
): panelColors is readonly string[] => Array.isArray(panelColors);

export const getHeatMapThresholds = (
  panelColors: Readonly<Record<number, string>>,
): readonly number[] => Object.keys(panelColors).map(Number).sort((left, right) => left - right);

export function resolveHeatMapColor(
  count: number,
  hasValue: boolean,
  panelColors: Readonly<Record<number, string>>,
  thresholds: readonly number[],
): string {
  if (thresholds.length === 0) return 'currentColor';
  if (!hasValue) return panelColors[thresholds[0]];

  let color = panelColors[thresholds[0]];
  for (const threshold of thresholds) {
    if (threshold > count) return panelColors[threshold];
    color = panelColors[threshold];
  }
  return color;
}

export function buildHeatMapLayout(options: {
  width: number;
  rectSize: number;
  legendCellSize: number;
  space: number;
  monthPlacement: HeatMapMonthPlacement;
  showWeekLabels: boolean;
  showMonthLabels: boolean;
  startDate: Date;
  endDate?: Date;
}): HeatMapLayout {
  const {
    rectSize,
    legendCellSize,
    space,
    monthPlacement,
    showWeekLabels,
    showMonthLabels,
    startDate,
    endDate,
  } = options;
  const cellPitch = rectSize + space;
  const leftPadding = showWeekLabels
    ? Math.max(HEAT_MAP_WEEK_LABEL_WIDTH, Math.ceil(rectSize * 2.5))
    : HEAT_MAP_EDGE_PADDING;
  const requestedWidth = Math.max(options.width, leftPadding + rectSize + HEAT_MAP_EDGE_PADDING);
  const hasFixedRange = Boolean(endDate && endDate >= startDate);
  const rangeDays = hasFixedRange ? differenceInHeatMapCalendarDays(startDate, endDate!) + 1 : 0;
  const fittedColumns = Math.max(
    1,
    Math.floor((requestedWidth - leftPadding + space - HEAT_MAP_EDGE_PADDING) / cellPitch),
  );
  const columnCount = hasFixedRange ? Math.max(1, Math.ceil(rangeDays / 7)) : fittedColumns;
  const gridWidth = columnCount * cellPitch - space;
  const gridHeight = 7 * cellPitch - space;
  const naturalWidth = leftPadding + gridWidth + HEAT_MAP_EDGE_PADDING;
  const width = hasFixedRange ? Math.max(requestedWidth, naturalWidth) : requestedWidth;
  const topPadding = showMonthLabels && monthPlacement === 'top'
    ? HEAT_MAP_MONTH_LABEL_HEIGHT + HEAT_MAP_MONTH_LABEL_GAP
    : HEAT_MAP_EDGE_PADDING;
  const gridBottom = topPadding + gridHeight;
  const monthLabelY = monthPlacement === 'top'
    ? HEAT_MAP_MONTH_LABEL_HEIGHT - HEAT_MAP_LABEL_BASELINE_OFFSET
    : gridBottom
      + HEAT_MAP_MONTH_LABEL_GAP
      + HEAT_MAP_MONTH_LABEL_HEIGHT
      - HEAT_MAP_LABEL_BASELINE_OFFSET;
  const contentBottom = gridBottom + (
    showMonthLabels && monthPlacement === 'bottom'
      ? HEAT_MAP_MONTH_LABEL_GAP + HEAT_MAP_MONTH_LABEL_HEIGHT
      : 0
  );
  const legendY = legendCellSize > 0 ? contentBottom + HEAT_MAP_LEGEND_GAP : undefined;
  const height = legendY === undefined
    ? contentBottom + HEAT_MAP_EDGE_PADDING
    : legendY + legendCellSize + HEAT_MAP_EDGE_PADDING;

  return {
    width,
    height,
    columnCount,
    cellPitch,
    gridWidth,
    gridHeight,
    leftPadding,
    topPadding,
    monthLabelY,
    legendY,
    hasFixedRange,
  };
}

export function createHeatMapDays(options: {
  startDate: Date;
  endDate?: Date;
  columnCount: number;
  data: ReadonlyMap<string, HeatMapValue>;
}): readonly HeatMapDay[] {
  const days: HeatMapDay[] = [];
  for (let index = 0; index < options.columnCount * 7; index += 1) {
    const dateObject = addHeatMapDays(options.startDate, index);
    if (options.endDate && dateObject > options.endDate) break;
    const date = getHeatMapDateKey(dateObject);
    const value = options.data.get(date);
    days.push({
      date,
      count: value?.count ?? 0,
      content: value?.content,
      data: value?.data,
      dateObject,
      column: Math.floor(index / 7),
      row: index % 7,
      index,
      hasValue: Boolean(value),
    });
  }
  return days;
}

export function createHeatMapMonthMarkers(options: {
  startDate: Date;
  endDate?: Date;
  columnCount: number;
  monthLabels: readonly string[] | false;
}): readonly HeatMapMonthMarker[] {
  if (options.monthLabels === false) return [];

  const markers: HeatMapMonthMarker[] = [];
  let previousMonth: number | undefined;
  for (let column = 0; column < options.columnCount; column += 1) {
    const date = addHeatMapDays(options.startDate, column * 7);
    if (options.endDate && date > options.endDate) break;
    const month = date.getMonth();
    if (month !== previousMonth) {
      markers.push({ column, label: options.monthLabels[month] ?? '', date });
      previousMonth = month;
    }
  }
  return markers;
}

export function getDefaultHeatMapDayLabel(day: HeatMapDay, locale?: string): string {
  const date = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(day.dateObject);
  return `${day.count} ${day.count === 1 ? 'activity' : 'activities'} on ${date}`;
}
