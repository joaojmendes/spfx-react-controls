import * as React from "react";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

interface IEmojiPickerStyleOptions {
  popoverWidth: number;
  maxGridHeight: number;
}

export const useEmojiPickerStyles = ({
  popoverWidth,
  maxGridHeight,
}: IEmojiPickerStyleOptions) =>
  React.useMemo(
    () => ({
      popover: css({
        padding: 0,
        width: popoverWidth,
        overflow: "hidden",
        borderRadius: tokens.borderRadiusMedium,
      }),

      header: css({
        display: "flex",
        flexWrap: "wrap",
        gap: "2px",
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      }),

      searchWrapper: css({
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
        "& > *": { width: "100% !important" },
      }),

      grid: css({
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(32px, 1fr))",
      
        gap: "2px",
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
        maxHeight: maxGridHeight,
        overflowY: "auto",
        scrollbarWidth: "thin",
        scrollbarColor: `${tokens.colorBrandBackground} transparent`,
        "&::-webkit-scrollbar": {
          width: 3,
        },
        "&::-webkit-scrollbar-track": {
          background: "transparent",
        },
        "&::-webkit-scrollbar-thumb": {
          background: tokens.colorBrandBackground,
          borderRadius: tokens.borderRadiusCircular,
        },
        "&::-webkit-scrollbar-thumb:hover": {
          background: tokens.colorBrandBackgroundHover,
        },
      }),

      empty: css({
        width: "100%",
        textAlign: "center",
        padding: `${tokens.spacingVerticalM} 0`,
        fontSize: tokens.fontSizeBase200,
        color: tokens.colorNeutralForeground3,
        columnSpan: "all",
      }),

      skinToneRow: css({
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS} ${tokens.spacingVerticalS}`,
        borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
      }),

      skinToneButton: css({
        transition: "transform 0.1s, outline-color 0.1s",
        cursor: "pointer",
        "&:hover": {
          transform: "scale(1.15)",
        },
        "&:focus-visible": {
          outline: `2px solid ${tokens.colorBrandForeground1}`,
          outlineOffset: 2,
        },
      }),

      skinToneButtonSelected: css({
        borderBottom: `2px solid ${tokens.colorBrandForeground1}`,
      }),

      skinToneButtonUnselected: css({
        borderBottom: "2px solid transparent",
      }),
     
    }),
    
    [popoverWidth, maxGridHeight],
  );

export type EmojiPickerStyles = ReturnType<typeof useEmojiPickerStyles>;
