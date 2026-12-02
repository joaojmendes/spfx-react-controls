import * as React from "react";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import { GANTT_CHART_PROGRESS_MARKER_HEIGHT } from "./GanttChart.constants";

export interface IGanttChartStyles {
  root: string;
  surface: string;
  chart: string;
  state: string;
  emptyIcon: string;
  stateDescription: string;
}

export const useGanttChartStyles = (isDarkTheme: boolean): IGanttChartStyles =>
  React.useMemo(
    () => ({
      root: css({
        width: "100%",
        minWidth: 0,
        color: tokens.colorNeutralForeground1,
      }),
      surface: css({
        width: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box",
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
        borderRadius: tokens.borderRadiusMedium,
        boxShadow: tokens.shadow4,
        backgroundColor: tokens.colorNeutralBackground1,
        overflow: "auto",
      }),
      chart: css`
        --wx-font-family: ${tokens.fontFamilyBase};
        --wx-font-size: ${tokens.fontSizeBase300};
        --wx-font-size-sm: ${tokens.fontSizeBase200};
        --wx-font-weight: ${tokens.fontWeightRegular};
        --wx-font-weight-md: ${tokens.fontWeightSemibold};
        --wx-color-font: ${tokens.colorNeutralForeground1};
        --wx-color-secondary-font: ${tokens.colorNeutralForeground2};
        --wx-background: ${tokens.colorNeutralBackground1};
        --wx-background-alt: ${tokens.colorNeutralBackground2};
        --wx-border: ${tokens.strokeWidthThin} solid
          ${tokens.colorNeutralStroke1};
        --wx-gantt-border-color: ${tokens.colorNeutralStroke1};
        --wx-gantt-border: ${tokens.strokeWidthThin} solid
          ${tokens.colorNeutralStroke1};
        --wx-gantt-form-header-border: none;
        --wx-gantt-icon-color: ${tokens.colorNeutralForeground3};
        --wx-gantt-bar-font: ${tokens.fontWeightRegular}
          ${tokens.fontSizeBase300} ${tokens.fontFamilyBase};
        --wx-gantt-bar-border-radius: ${tokens.borderRadiusMedium};
        --wx-gantt-milestone-border-radius: ${tokens.borderRadiusMedium};
        --wx-gantt-task-color: ${tokens.colorBrandBackground};
        --wx-gantt-task-font-color: ${tokens.colorNeutralForegroundOnBrand};
        --wx-gantt-task-fill-color: ${tokens.colorBrandBackground};
        --wx-gantt-task-border-color: ${tokens.colorBrandBackground};
        --wx-gantt-task-border: ${tokens.strokeWidthThin} solid transparent;
        --wx-gantt-summary-color: ${tokens.colorPaletteGreenBackground3};
        --wx-gantt-summary-font-color: ${tokens.colorNeutralForegroundOnBrand};
        --wx-gantt-summary-fill-color: ${tokens.colorPaletteGreenForeground1};
        --wx-gantt-summary-border-color: ${tokens.colorPaletteGreenForeground1};
        --wx-gantt-summary-border: ${tokens.strokeWidthThin} solid transparent;
        --wx-gantt-project-color: ${tokens.colorPaletteGreenBackground3};
        --wx-gantt-project-font-color: ${tokens.colorNeutralForegroundOnBrand};
        --wx-gantt-project-fill-color: ${tokens.colorPaletteGreenForeground1};
        --wx-gantt-project-border-color: ${tokens.colorPaletteGreenForeground1};
        --wx-gantt-project-border: ${tokens.strokeWidthThin} solid transparent;
        --wx-gantt-milestone-color: ${tokens.colorPaletteBerryForeground1};
        --wx-gantt-select-color: ${tokens.colorNeutralBackground1Hover};
        --wx-gantt-link-color: ${tokens.colorNeutralStrokeAccessible};
        --wx-gantt-link-marker-background: ${tokens.colorNeutralStrokeAccessible};
        --wx-gantt-link-marker-color: ${tokens.colorNeutralStrokeAccessible};
        --wx-gantt-bar-shadow: ${tokens.shadow4};
        --wx-gantt-progress-marker-height: ${GANTT_CHART_PROGRESS_MARKER_HEIGHT}px;
        --wx-gantt-progress-border-color: ${tokens.colorNeutralStroke1};
        --wx-gantt-baseline-border-radius: ${tokens.borderRadiusSmall};
        --wx-grid-header-font: ${tokens.fontWeightSemibold}
          ${tokens.fontSizeBase300} ${tokens.fontFamilyBase};
        --wx-grid-header-font-color: ${tokens.colorNeutralForeground1};
        --wx-grid-header-text-transform: capitalize;
        --wx-grid-header-shadow: none;
        --wx-grid-body-font: ${tokens.fontWeightRegular}
          ${tokens.fontSizeBase300} ${tokens.fontFamilyBase};
        --wx-grid-body-font-color: ${tokens.colorNeutralForeground1};
        --wx-grid-body-row-border: ${tokens.strokeWidthThin} solid
          ${tokens.colorNeutralStroke1};
        --wx-grid-body-cell-border: ${tokens.strokeWidthThin} solid transparent;
        --wx-timescale-font: ${tokens.fontWeightSemibold}
          ${tokens.fontSizeBase200} ${tokens.fontFamilyBase};
        --wx-timescale-font-color: ${tokens.colorNeutralForeground1};
        --wx-timescale-text-transform: uppercase;
        --wx-timescale-shadow: none;
        --wx-timescale-border: ${tokens.strokeWidthThin} solid
          ${tokens.colorNeutralStroke1};
        --wx-gantt-holiday-background: ${tokens.colorNeutralBackground3};
        --wx-gantt-holiday-color: ${tokens.colorNeutralForeground3};
        --wx-gantt-marker-font: ${tokens.fontWeightSemibold}
          ${tokens.fontSizeBase200} ${tokens.fontFamilyBase};
        --wx-gantt-marker-font-color: ${tokens.colorNeutralForegroundInverted};
        --wx-gantt-marker-color: ${tokens.colorBrandForegroundLink};
        --wx-tooltip-font: ${tokens.fontWeightRegular} ${tokens.fontSizeBase300}
          ${tokens.fontFamilyBase};
        --wx-tooltip-font-color: ${tokens.colorNeutralForegroundInverted};
        --wx-tooltip-background: ${tokens.colorNeutralBackgroundInverted};
        --wx-sidebar-close-icon: ${tokens.colorNeutralStroke1};
        --wx-gantt-load-normal-color: ${tokens.colorPaletteGreenBackground1};
        --wx-gantt-load-danger-color: ${tokens.colorPaletteRedBackground1};

        width: 100%;
        height: 100%;
        overflow: auto;
        color: ${tokens.colorNeutralForeground1};
        background: ${tokens.colorNeutralBackground1};
        font-family: ${tokens.fontFamilyBase};
        ${isDarkTheme ? "color-scheme: dark;" : ""}

        & > * {
          flex: 1 1 0;
          min-height: 0;
          overflow: auto;
          display: flex;
          flex-direction: column;
        }

        .wx-gantt {
          flex: 1 1 0;
          min-height: 0;
          height: 100%;
          overflow: auto;
        }

        .wx-gantt [class*="link"] path,
        .wx-gantt [class*="Link"] path,
        .wx-gantt [class*="dependency"] path,
        .wx-gantt [class*="Dependency"] path,
        .wx-gantt [class*="connector"] path,
        .wx-gantt [class*="Connector"] path {
          fill: none;
          stroke: ${tokens.colorNeutralStrokeAccessible};
          stroke-width: ${tokens.strokeWidthThick};
        }

        .wx-gantt [class*="link"] polygon,
        .wx-gantt [class*="Link"] polygon,
        .wx-gantt [class*="link"] marker path,
        .wx-gantt [class*="Link"] marker path {
          fill: ${tokens.colorNeutralStrokeAccessible};
          stroke: none;
        }

        .wx-gantt [class*="split"],
        .wx-gantt [class*="resizer"] {
          min-width: ${tokens.strokeWidthThick};
        }

        * {
          scrollbar-width: thin;
          scrollbar-color: ${tokens.colorBrandBackground} transparent;
        }

        *::-webkit-scrollbar {
          width: ${tokens.spacingHorizontalS};
          height: ${tokens.spacingVerticalS};
        }

        *::-webkit-scrollbar-thumb {
          background: ${tokens.colorBrandBackground};
          border-radius: ${tokens.borderRadiusMedium};
        }

        *::-webkit-scrollbar-thumb:hover {
          background: ${tokens.colorBrandBackgroundHover};
        }

        *::-webkit-scrollbar-track {
          background: transparent;
        }
      `,
      state: css({
        width: "100%",
        height: "100%",
        minHeight: "inherit",
        boxSizing: "border-box",
        color: tokens.colorNeutralForeground1,
        backgroundColor: tokens.colorNeutralBackground1,
      }),
      emptyIcon: css({
        color: tokens.colorBrandForeground1,
      }),
      stateDescription: css({
        maxWidth: "42ch",
        textAlign: "center",
        color: tokens.colorNeutralForeground2,
      }),
    }),
    [isDarkTheme],
  );
