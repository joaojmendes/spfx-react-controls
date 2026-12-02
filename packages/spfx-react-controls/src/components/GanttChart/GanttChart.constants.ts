import type { IColumnConfig, IScaleConfig } from "@svar-ui/react-gantt";
import { format } from "date-fns";

export const GANTT_CHART_STYLESHEET_URL =
  "https://cdn.jsdelivr.net/npm/@svar-ui/react-gantt@2.5.2/dist-full/index.css";
export const GANTT_CHART_ICON_FONT_URL =
  "https://cdn.svar.dev/fonts/wxi/wx-icons.css";

export const DEFAULT_GANTT_CHART_HEIGHT = 640;
export const DEFAULT_GANTT_CHART_MIN_HEIGHT = 320;
export const DEFAULT_GANTT_CHART_CELL_HEIGHT = 38;
export const DEFAULT_GANTT_CHART_CELL_WIDTH = 100;
export const DEFAULT_GANTT_CHART_SCALE_HEIGHT = 38;
export const DEFAULT_GANTT_CHART_GRID_WIDTH = 360;
export const MIN_GANTT_CHART_GRID_WIDTH = 64;
export const COLLAPSED_GANTT_CHART_GRID_WIDTH = 0;
export const DEFAULT_GANTT_CHART_GRID_COLLAPSE_THRESHOLD = 48;
export const GANTT_CHART_PROGRESS_MARKER_HEIGHT = 26;

export type GanttChartScaleKey =
  | "hour"
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year";

export type GanttChartColumnKey =
  | "text"
  | "start"
  | "duration"
  | "end"
  | "progress";

export type GanttChartColumnLabels = Record<GanttChartColumnKey, string>;

export const DEFAULT_GANTT_CHART_SCALE: GanttChartScaleKey = "day";

export const DEFAULT_GANTT_CHART_COLUMN_LABELS: GanttChartColumnLabels = {
  text: "Task name",
  start: "Start",
  duration: "Duration",
  end: "End",
  progress: "Progress",
};

export const GANTT_CHART_SCALE_PRESETS: Record<
  GanttChartScaleKey,
  IScaleConfig[]
> = {
  hour: [
    {
      unit: "day",
      step: 1,
      format: (date: Date): string => format(date, "dd MMM yyyy"),
    },
    {
      unit: "hour",
      step: 1,
      format: (date: Date): string => format(date, "HH:mm"),
    },
  ],
  day: [
    {
      unit: "month",
      step: 1,
      format: (date: Date): string => format(date, "MMMM yyyy"),
    },
    {
      unit: "day",
      step: 1,
      format: (date: Date): string => format(date, "d EEEEEE"),
    },
  ],
  week: [
    {
      unit: "month",
      step: 1,
      format: (date: Date): string => format(date, "MMMM yyyy"),
    },
    {
      unit: "week",
      step: 1,
      format: (date: Date): string => format(date, "'W'w"),
    },
  ],
  month: [
    {
      unit: "year",
      step: 1,
      format: (date: Date): string => format(date, "yyyy"),
    },
    {
      unit: "month",
      step: 1,
      format: (date: Date): string => format(date, "MMM"),
    },
  ],
  quarter: [
    {
      unit: "year",
      step: 1,
      format: (date: Date): string => format(date, "yyyy"),
    },
    {
      unit: "quarter",
      step: 1,
      format: (date: Date): string => format(date, "QQQ"),
    },
  ],
  year: [
    {
      unit: "year",
      step: 1,
      format: (date: Date): string => format(date, "yyyy"),
    },
  ],
};

export const getGanttChartColumnDefinitions = (
  labels: Partial<GanttChartColumnLabels> = {},
): Record<GanttChartColumnKey, IColumnConfig> => {
  const resolvedLabels = {
    ...DEFAULT_GANTT_CHART_COLUMN_LABELS,
    ...labels,
  };

  return {
    text: {
      id: "text",
      header: resolvedLabels.text,
      width: 180,
      sort: false,
    },
    start: {
      id: "start",
      header: resolvedLabels.start,
      width: 120,
      align: "center",
      sort: false,
    },
    duration: {
      id: "duration",
      header: resolvedLabels.duration,
      width: 90,
      align: "center",
      sort: false,
    },
    end: {
      id: "end",
      header: resolvedLabels.end,
      width: 120,
      align: "center",
      sort: false,
    },
    progress: {
      id: "progress",
      header: resolvedLabels.progress,
      width: 90,
      align: "center",
      sort: false,
    },
  };
};

export const getGanttChartDefaultColumns = (
  labels?: Partial<GanttChartColumnLabels>,
): IColumnConfig[] => {
  const definitions = getGanttChartColumnDefinitions(labels);

  return [definitions.text, definitions.start, definitions.duration];
};

export const getGanttChartColumns = (
  visibleColumns?: GanttChartColumnKey[],
  labels?: Partial<GanttChartColumnLabels>,
): IColumnConfig[] => {
  const definitions = getGanttChartColumnDefinitions(labels);

  if (!visibleColumns || visibleColumns.length === 0) {
    return getGanttChartDefaultColumns(labels);
  }

  return visibleColumns.map((columnKey) => definitions[columnKey]);
};
