import type * as React from 'react';

export interface HeatMapValue {
  date: string;
  count: number;
  content?: React.ReactNode | readonly string[];
  data?: unknown;
}

export interface HeatMapDay extends HeatMapValue {
  dateObject: Date;
  column: number;
  row: number;
  index: number;
  hasValue: boolean;
}

export type HeatMapMonthPlacement = 'top' | 'bottom';

export type HeatMapPanelColors = Record<number, string> | readonly string[];

export type HeatMapDayActivationEvent =
  | React.MouseEvent<SVGRectElement>
  | React.KeyboardEvent<SVGRectElement>;

export type HeatMapRectRender = (
  props: React.SVGProps<SVGRectElement>,
  value: HeatMapDay,
) => React.ReactElement | void;

export type HeatMapLegendRender = (
  props: React.SVGProps<SVGRectElement>,
  threshold: number,
) => React.ReactNode;

export interface HeatMapProps {
  value?: readonly HeatMapValue[];
  startDate?: Date;
  endDate?: Date;
  rectSize?: number;
  legendCellSize?: number;
  space?: number;
  monthPlacement?: HeatMapMonthPlacement;
  weekLabels?: readonly string[] | false;
  monthLabels?: readonly string[] | false;
  panelColors?: HeatMapPanelColors;
  rectProps?: React.SVGProps<SVGRectElement>;
  legendProps?: React.SVGProps<SVGRectElement>;
  rectRender?: HeatMapRectRender;
  legendRender?: HeatMapLegendRender;
  showTooltip?: boolean;
  getTooltipContent?: (day: HeatMapDay) => React.ReactNode;
  getDayAriaLabel?: (day: HeatMapDay) => string;
  onDayClick?: (day: HeatMapDay, event: React.MouseEvent<SVGRectElement>) => void;
  onDayActivate?: (day: HeatMapDay, event: HeatMapDayActivationEvent) => void;
  width?: number | string;
  height?: number | string;
  responsive?: boolean;
  defaultContainerWidth?: number;
  ariaLabel?: string;
  locale?: string;
  className?: string;
  style?: React.CSSProperties;
  svgProps?: Omit<React.SVGProps<SVGSVGElement>, 'children' | 'width' | 'height'>;
}

export interface HeatMapLayout {
  width: number;
  height: number;
  columnCount: number;
  cellPitch: number;
  gridWidth: number;
  gridHeight: number;
  leftPadding: number;
  topPadding: number;
  monthLabelY: number;
  legendY?: number;
  hasFixedRange: boolean;
}

export interface HeatMapMonthMarker {
  column: number;
  label: string;
  date: Date;
}

export interface HeatMapModel {
  layout: HeatMapLayout;
  days: readonly HeatMapDay[];
  months: readonly HeatMapMonthMarker[];
  panelColors: Readonly<Record<number, string>>;
  thresholds: readonly number[];
}

export interface HeatMapDayCellProps {
  day: HeatMapDay;
  x: number;
  y: number;
  size: number;
  fill: string;
  rectProps?: React.SVGProps<SVGRectElement>;
  rectRender?: HeatMapRectRender;
  showTooltip: boolean;
  tooltipContent: React.ReactNode;
  ariaLabel: string;
  onDayClick?: HeatMapProps['onDayClick'];
  onDayActivate?: HeatMapProps['onDayActivate'];
}

export interface HeatMapLegendProps {
  panelColors: Readonly<Record<number, string>>;
  thresholds: readonly number[];
  x: number;
  y: number;
  cellSize: number;
  space: number;
  rectProps?: React.SVGProps<SVGRectElement>;
  render?: HeatMapLegendRender;
}

export interface HeatMapMonthLabelsProps {
  markers: readonly HeatMapMonthMarker[];
  leftPadding: number;
  cellPitch: number;
  y: number;
}

export interface HeatMapWeekLabelsProps {
  labels: readonly string[] | false;
  topPadding: number;
  cellPitch: number;
  rectSize: number;
  leftPadding: number;
}

export interface HeatMapSvgProps {
  model: HeatMapModel;
  rectSize: number;
  legendCellSize: number;
  space: number;
  weekLabels: readonly string[] | false;
  rectProps?: HeatMapProps['rectProps'];
  legendProps?: HeatMapProps['legendProps'];
  rectRender?: HeatMapProps['rectRender'];
  legendRender?: HeatMapProps['legendRender'];
  showTooltip: boolean;
  getTooltipContent?: HeatMapProps['getTooltipContent'];
  getDayAriaLabel?: HeatMapProps['getDayAriaLabel'];
  onDayClick?: HeatMapProps['onDayClick'];
  onDayActivate?: HeatMapProps['onDayActivate'];
  ariaLabel: string;
  locale?: string;
  height?: number | string;
  svgProps?: HeatMapProps['svgProps'];
}
