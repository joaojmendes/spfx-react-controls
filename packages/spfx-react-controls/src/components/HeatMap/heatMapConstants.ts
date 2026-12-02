import { tokens } from '@fluentui/react-components';

export const DEFAULT_HEAT_MAP_RECT_SIZE = 11;
export const DEFAULT_HEAT_MAP_LEGEND_CELL_SIZE = 11;
export const DEFAULT_HEAT_MAP_SPACE = 2;
export const DEFAULT_HEAT_MAP_WIDTH = 676;
export const HEAT_MAP_EDGE_PADDING = 4;
export const HEAT_MAP_WEEK_LABEL_WIDTH = 32;
export const HEAT_MAP_MONTH_LABEL_HEIGHT = 20;
export const HEAT_MAP_MONTH_LABEL_GAP = 6;
export const HEAT_MAP_LEGEND_GAP = 8;
export const HEAT_MAP_LABEL_BASELINE_OFFSET = 2;

export const DEFAULT_HEAT_MAP_WEEK_LABELS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export const DEFAULT_HEAT_MAP_MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const DEFAULT_HEAT_MAP_PANEL_COLORS = [
  tokens.colorNeutralBackground3,
  tokens.colorBrandBackground2,
  tokens.colorBrandBackground2Hover,
  tokens.colorBrandBackground,
  tokens.colorBrandBackgroundPressed,
] as const;
