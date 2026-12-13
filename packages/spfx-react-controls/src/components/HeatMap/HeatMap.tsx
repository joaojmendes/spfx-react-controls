"use client";

import * as React from "react";
import { cx } from "@emotion/css";
import { Stack } from "../Stack";
import {
  DEFAULT_HEAT_MAP_LEGEND_CELL_SIZE,
  DEFAULT_HEAT_MAP_MONTH_LABELS,
  DEFAULT_HEAT_MAP_RECT_SIZE,
  DEFAULT_HEAT_MAP_SPACE,
  DEFAULT_HEAT_MAP_WEEK_LABELS,
  DEFAULT_HEAT_MAP_WIDTH,
} from "./heatMapConstants";
import { HeatMapSvg } from "./HeatMapSvg";
import type { HeatMapProps } from "./HeatMap.types";
import { useHeatMapContainer } from "./useHeatMapContainer";
import { useHeatMapModel } from "./useHeatMapModel";
import { useHeatMapStyles } from "./useHeatMapStyles";
import { useHeatMapStrings } from "../../hooks/useLocalizationStrings";

const normalizePositiveNumber = (value: number, fallback: number): number =>
  Number.isFinite(value) && value > 0 ? value : fallback;

const normalizeNonNegativeNumber = (value: number, fallback: number): number =>
  Number.isFinite(value) && value >= 0 ? value : fallback;

export const HeatMap = React.forwardRef<SVGSVGElement, HeatMapProps>(
  function HeatMap(
    {
      value = [],
      startDate,
      endDate,
      rectSize = DEFAULT_HEAT_MAP_RECT_SIZE,
      legendCellSize = DEFAULT_HEAT_MAP_LEGEND_CELL_SIZE,
      space = DEFAULT_HEAT_MAP_SPACE,
      monthPlacement = "top",
      weekLabels = DEFAULT_HEAT_MAP_WEEK_LABELS,
      monthLabels = DEFAULT_HEAT_MAP_MONTH_LABELS,
      panelColors,
      rectProps,
      legendProps,
      rectRender,
      legendRender,
      showTooltip = true,
      getTooltipContent,
      getDayAriaLabel,
      onDayClick,
      onDayActivate,
      width,
      height,
      responsive = true,
      defaultContainerWidth = DEFAULT_HEAT_MAP_WIDTH,
      ariaLabel,
      locale,
      className,
      style,
      svgProps,
    },
    forwardedRef,
  ) {
    const styles = useHeatMapStyles();
    const strings = useHeatMapStrings();
    const initialDateRef = React.useRef(new Date());
    const safeDefaultWidth = normalizePositiveNumber(
      defaultContainerWidth,
      DEFAULT_HEAT_MAP_WIDTH,
    );
    const safeRectSize = normalizePositiveNumber(
      rectSize,
      DEFAULT_HEAT_MAP_RECT_SIZE,
    );
    const safeLegendCellSize = normalizeNonNegativeNumber(
      legendCellSize,
      DEFAULT_HEAT_MAP_LEGEND_CELL_SIZE,
    );
    const safeSpace = normalizeNonNegativeNumber(space, DEFAULT_HEAT_MAP_SPACE);
    const { containerRef, containerWidth } = useHeatMapContainer(
      safeDefaultWidth,
      responsive,
    );
    const numericWidth =
      typeof width === "number"
        ? normalizePositiveNumber(width, safeDefaultWidth)
        : containerWidth;
    const model = useHeatMapModel({
      value,
      startDate: startDate ?? initialDateRef.current,
      endDate,
      width: numericWidth,
      rectSize: safeRectSize,
      legendCellSize: safeLegendCellSize,
      space: safeSpace,
      monthPlacement,
      weekLabels,
      monthLabels,
      panelColors,
    });
    const rootWidth = width ?? (responsive ? "100%" : model.layout.width);

    return (
      <Stack
        ref={containerRef}
        direction="vertical"
        width={rootWidth}
        className={cx(styles.root, className)}
        style={style}
      >
        <Stack direction="vertical" className={styles.scrollArea}>
          <HeatMapSvg
            ref={forwardedRef}
            model={model}
            rectSize={safeRectSize}
            legendCellSize={safeLegendCellSize}
            space={safeSpace}
            weekLabels={weekLabels}
            rectProps={rectProps}
            legendProps={legendProps}
            rectRender={rectRender}
            legendRender={legendRender}
            showTooltip={showTooltip}
            getTooltipContent={getTooltipContent}
            getDayAriaLabel={getDayAriaLabel}
            onDayClick={onDayClick}
            onDayActivate={onDayActivate}
            ariaLabel={ariaLabel ?? strings.ariaLabel}
            locale={locale}
            height={height}
            svgProps={svgProps}
          />
        </Stack>
      </Stack>
    );
  },
);
