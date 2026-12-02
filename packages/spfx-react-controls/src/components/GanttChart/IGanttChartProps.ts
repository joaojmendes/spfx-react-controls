import type {
  ComponentProps,
  CSSProperties,
  ReactNode,
} from "react";
import type {
  Gantt as SvarGantt,
  IApi,
  IColumnConfig,
  ILink,
  IScaleConfig,
  ITask,
  Tooltip as SvarTooltip,
} from "@svar-ui/react-gantt";
import type {
  GanttChartColumnKey,
  GanttChartColumnLabels,
  GanttChartScaleKey,
} from "./GanttChart.constants";

type SvarGanttProps = ComponentProps<typeof SvarGantt>;
type SvarTooltipProps = ComponentProps<typeof SvarTooltip>;

type SvarGanttPassThroughProps = Omit<
  SvarGanttProps,
  | "tasks"
  | "links"
  | "columns"
  | "scales"
  | "cellHeight"
  | "cellWidth"
  | "scaleHeight"
  | "children"
  | "ref"
>;

export type GanttChartSvarTheme = "willow" | "willowDark" | "none";

export interface IGanttChartMessages {
  loading?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  errorPrefix?: string;
}

export interface IGanttChartProps extends SvarGanttPassThroughProps {
  title?: ReactNode;
  tasks?: ITask[];
  links?: ILink[];
  columns?: false | IColumnConfig[];
  visibleColumns?: GanttChartColumnKey[];
  columnLabels?: Partial<GanttChartColumnLabels>;
  scale?: GanttChartScaleKey;
  scales?: IScaleConfig[];
  height?: number | string;
  minHeight?: number | string;
  cellHeight?: number;
  cellWidth?: number;
  scaleHeight?: number;
  minGridWidth?: number;
  defaultGridWidth?: number;
  className?: string;
  styles?: CSSProperties;
  chartClassName?: string;
  chartStyles?: CSSProperties;
  theme?: GanttChartSvarTheme;
  isDarkTheme?: boolean;
  showTooltip?: boolean;
  tooltipContent?: SvarTooltipProps["content"];
  isLoading?: boolean;
  error?: string | Error | ReactNode;
  emptyContent?: ReactNode;
  loadingContent?: ReactNode;
  errorContent?: ReactNode;
  showEmptyState?: boolean;
  messages?: IGanttChartMessages;
  loadStylesheets?: boolean;
  styleSheetHref?: string;
  iconFontHref?: string;
  ariaLabel?: string;
}

export type GanttChartApi = IApi;
export type GanttChartTask = ITask;
export type GanttChartLink = ILink;
export type GanttChartColumn = IColumnConfig;
export type GanttChartScale = IScaleConfig;
