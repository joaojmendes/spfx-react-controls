import { describe, expect, it } from 'vitest';
import {
  HEAT_MAP_LABEL_BASELINE_OFFSET,
  HEAT_MAP_MONTH_LABEL_GAP,
  HEAT_MAP_MONTH_LABEL_HEIGHT,
} from './heatMapConstants';
import {
  buildHeatMapLayout,
  convertHeatMapPanelColors,
  createHeatMapDays,
  differenceInHeatMapCalendarDays,
  getHeatMapDateKey,
  getHeatMapStartOfWeek,
  getHeatMapThresholds,
  normalizeHeatMapData,
  parseHeatMapDate,
  resolveHeatMapColor,
} from './heatMapUtils';

describe('heat map date helpers', () => {
  it('parses supported local date formats without shifting calendar days', () => {
    const slashDate = parseHeatMapDate('2026/3/29');
    const dashDate = parseHeatMapDate('2026-03-29');

    expect(slashDate && getHeatMapDateKey(slashDate)).toBe('2026/3/29');
    expect(dashDate && getHeatMapDateKey(dashDate)).toBe('2026/3/29');
    expect(parseHeatMapDate('2026/2/30')).toBeUndefined();
  });

  it('normalizes a range to Sunday and compares calendar days independently of DST hours', () => {
    const start = new Date(2026, 2, 25, 23, 45);
    const end = new Date(2026, 3, 1, 1, 15);

    expect(getHeatMapStartOfWeek(start).getDay()).toBe(0);
    expect(differenceInHeatMapCalendarDays(start, end)).toBe(7);
  });

  it('normalizes values and lets the last duplicate date win', () => {
    const data = normalizeHeatMapData([
      { date: '2026-01-04', count: 2 },
      { date: 'invalid', count: 99 },
      { date: '2026/1/4', count: 7 },
    ]);

    expect(data.size).toBe(1);
    expect(data.get('2026/1/4')?.count).toBe(7);
  });
});

describe('heat map layout and colors', () => {
  it('adapts open ranges to the requested width and expands fixed ranges', () => {
    const common = {
      width: 160,
      rectSize: 10,
      legendCellSize: 0,
      space: 2,
      monthPlacement: 'top' as const,
      showWeekLabels: false,
      showMonthLabels: false,
      startDate: new Date(2026, 0, 4),
    };
    const responsive = buildHeatMapLayout(common);
    const fixed = buildHeatMapLayout({ ...common, endDate: new Date(2026, 11, 31) });

    expect(responsive.width).toBe(160);
    expect(responsive.hasFixedRange).toBe(false);
    expect(fixed.hasFixedRange).toBe(true);
    expect(fixed.columnCount).toBe(52);
    expect(fixed.width).toBeGreaterThan(160);
  });

  it('keeps month labels separated from the calendar grid', () => {
    const common = {
      width: 320,
      rectSize: 11,
      legendCellSize: 0,
      space: 2,
      showWeekLabels: false,
      showMonthLabels: true,
      startDate: new Date(2026, 0, 4),
    };
    const top = buildHeatMapLayout({ ...common, monthPlacement: 'top' });
    const bottom = buildHeatMapLayout({ ...common, monthPlacement: 'bottom' });

    expect(top.topPadding).toBe(HEAT_MAP_MONTH_LABEL_HEIGHT + HEAT_MAP_MONTH_LABEL_GAP);
    expect(top.topPadding - top.monthLabelY).toBe(
      HEAT_MAP_MONTH_LABEL_GAP + HEAT_MAP_LABEL_BASELINE_OFFSET,
    );
    expect(bottom.monthLabelY - (bottom.topPadding + bottom.gridHeight)).toBe(
      HEAT_MAP_MONTH_LABEL_GAP
        + HEAT_MAP_MONTH_LABEL_HEIGHT
        - HEAT_MAP_LABEL_BASELINE_OFFSET,
    );
  });

  it('creates seven row-aligned days per calendar column', () => {
    const days = createHeatMapDays({
      startDate: new Date(2026, 0, 4),
      endDate: new Date(2026, 0, 17),
      columnCount: 2,
      data: normalizeHeatMapData([{ date: '2026/1/5', count: 4 }]),
    });

    expect(days).toHaveLength(14);
    expect(days[1]).toMatchObject({ date: '2026/1/5', row: 1, column: 0, count: 4 });
    expect(days[7]).toMatchObject({ date: '2026/1/11', row: 0, column: 1 });
  });

  it('converts dynamic palettes to thresholds and resolves empty and counted cells', () => {
    const colors = ['#eeeeee', '#cce4f7', '#5b9bd5', '#0f6cbd', '#003e73'];
    const palette = convertHeatMapPanelColors(colors, 20);
    const thresholds = getHeatMapThresholds(palette);

    expect(thresholds).toEqual([0, 5, 10, 15, 20]);
    expect(resolveHeatMapColor(0, false, palette, thresholds)).toBe('#eeeeee');
    expect(resolveHeatMapColor(6, true, palette, thresholds)).toBe('#5b9bd5');
    expect(resolveHeatMapColor(25, true, palette, thresholds)).toBe('#003e73');
  });
});
