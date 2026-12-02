import * as React from "react";
import { css, keyframes } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

interface IIconPickerStyleOptions {
  popoverWidth: number;
  iconSize: number;
}

const pulseKf = keyframes({
  "0%, 100%": { opacity: 1 },
  "50%": { opacity: 0.35 },
});

export const useIconPickerStyles = ({
  popoverWidth,
  iconSize,
}: IIconPickerStyleOptions) =>
  React.useMemo(
    () => ({
      popover: css({
        padding: 0,
        width: popoverWidth,
        overflow: "hidden",
        borderRadius: tokens.borderRadiusMedium,
      }),

      dropdownRow: css({

        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
        "& > *": { flex: "1 1 0", minWidth: 0 },
      }),

      searchWrapper: css({
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
        paddingBottom: 10,
        "& > *": { width: "100% !important" },
      }),

      iconCard: css({
        minWidth: 0,
        width: iconSize + 16,
        height: iconSize + 16,
        padding: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        border: "none",
        borderRadius: tokens.borderRadiusMedium,
        transition: "transform 0.1s",
        color: tokens.colorNeutralForeground2,
        "&:hover": {
          transform: "scale(1.08)",
          color: tokens.colorNeutralForeground1,
        },
        "&:focus-visible": {
          outline: `2px solid ${tokens.colorBrandForeground1}`,
          outlineOffset: 2,
        },
      }),

      iconCardSelected: css({
        backgroundColor: `${tokens.colorBrandBackground2} !important`,
        color: tokens.colorBrandForeground1,
        outline: `1.5px solid ${tokens.colorBrandStroke1}`,
        outlineOffset: 0,
      }),

      empty: css({
        gridColumn: "1 / -1",
        width: "100%",
        textAlign: "center",
        padding: `${tokens.spacingVerticalL} 0`,
        fontSize: tokens.fontSizeBase200,
        color: tokens.colorNeutralForeground3,
      }),

      skeletonItem: css({
        width: iconSize + 16,
        height: iconSize + 16,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
        animation: `${pulseKf} 1.4s ease-in-out infinite`,
      }),
    }),
    [popoverWidth, iconSize],
  );

export type IconPickerStyles = ReturnType<typeof useIconPickerStyles>;
