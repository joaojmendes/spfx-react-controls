import type { HeatMapValue } from '@spteck/spfx-react-controls';

export const HEAT_MAP_START_DATE = new Date(2026, 0, 4);
export const HEAT_MAP_END_DATE = new Date(2026, 11, 31);

const formatDate = (date: Date): string =>
  `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;

export const heatMapActivity: readonly HeatMapValue[] = Array.from(
  { length: 362 },
  (_, index): HeatMapValue | undefined => {
    if (index % 4 === 0 || index % 17 === 0) return undefined;
    const date = new Date(HEAT_MAP_START_DATE);
    date.setDate(date.getDate() + index);
    const count = ((index * 7) % 23) + 1;

    return {
      date: formatDate(date),
      count,
      content: `${count} contributions`,
      data: { source: index % 2 === 0 ? 'SharePoint' : 'Teams' },
    };
  },
).filter((value): value is HeatMapValue => Boolean(value));
