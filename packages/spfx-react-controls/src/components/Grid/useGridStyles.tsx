/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from "react";

import { tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { THorizontalSpacing, TVerticalSpacing } from "../../types";

import { IGridProps } from "./IGridProps";
import { useComponentUtils } from "../../utils";

export const useGridStyles = (props: IGridProps) => {
  const {
    cols,
    verticalSpacing,
    horizontalSpacing,
    styles,
    gridItemAutoFlow,
    minItemWidth,
    enableInfiniteScroll,
  } = props;
  const { getSpacing, getCurrentDevice, getBaseStyles } = useComponentUtils();

  const gridStyles = React.useCallback(
    (containerWidth: number, containerHeight: number): React.CSSProperties => {
      const baseStyles = getBaseStyles(props, containerWidth, containerHeight);
      const wgapRow = getSpacing<TVerticalSpacing>(
        verticalSpacing as string,
        containerWidth,
        "vertical",
      );
      const wgapCol = getSpacing<THorizontalSpacing>(
        horizontalSpacing as string,
        containerWidth,
        "horizontal",
      );
      const wgap = `${wgapRow} ${wgapCol}`;
      const device = getCurrentDevice(containerWidth);
      let gridTemplateColumns = `repeat(auto-${gridItemAutoFlow ?? "fill"}, minmax(min(100%, ${minItemWidth ?? 250}px), 1fr))`;
      if (cols && cols > 0) {
        let numberCols = cols ?? 0;
        switch (device) {
          case "ExtraSmall":
            numberCols = Math.min(cols, 1);
            break;
          case "Small":
            numberCols = Math.min(cols, 2);
            break;
          case "Medium":
            numberCols = Math.min(cols, 3);
            break;
          case "Large":
            numberCols = Math.min(cols, 4);
            break;
          case "ExtraLarge":
            numberCols = Math.min(cols, 4);
            break;
          case "ExtraExtraLarge":
            numberCols = Math.min(cols, 5);
            break;
          case "XXXLarge":
            numberCols = Math.min(cols, 6);
            break;
          default:
            numberCols = 0;
        }
        gridTemplateColumns = `repeat(${numberCols},  minmax(auto, 1fr))`;
      }

      return {
        ...baseStyles,
        display: "grid",
        gridTemplateColumns: gridTemplateColumns,
        gap: wgap,
        
        overflow: "hidden",
        overflowY: enableInfiniteScroll ? "auto" : "hidden",
        ...(enableInfiniteScroll ? {
          scrollbarWidth: 'thin' as const,
          scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3}`,
          paddingRight: '10px',
        } : {}),

        ...styles,
      };
    },
    [
      getBaseStyles,
      props,
      getSpacing,
      verticalSpacing,
      horizontalSpacing,
      getCurrentDevice,
      cols,
      styles,
      gridItemAutoFlow,
      minItemWidth,
      enableInfiniteScroll,
    ],
  );

  const scrollbarClassName = React.useMemo(() => {
    if (!enableInfiniteScroll) return undefined;
    return css`
      &::-webkit-scrollbar {
        width: 6px !important;
        height: 6px !important;
      }
      &::-webkit-scrollbar-track {
        background: ${tokens.colorNeutralBackground3} !important;
        border-radius: ${tokens.borderRadiusMedium} !important;
      }
      &::-webkit-scrollbar-thumb {
        background: ${tokens.colorBrandBackground} !important;
        border-radius: ${tokens.borderRadiusMedium} !important;
      }
      &::-webkit-scrollbar-thumb:hover {
        background: ${tokens.colorBrandBackgroundHover} !important;
      }
    `;
  }, [enableInfiniteScroll]);

  return { gridStyles, scrollbarClassName };
};
