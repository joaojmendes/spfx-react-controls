import * as React from "react";
import {
  Tooltip,
  type Theme,
} from "@fluentui/react-components";

import type {
  CustomTooltipAppearance,
  ICustomTooltipProps,
} from "./ICustomTooltipProps";
import { useSPFxTheme } from "../../spfx/useSPFxTheme";

interface IResolvedTooltipColors {
  backgroundColor: string;
  color: string;
  borderColor: string;
}

const resolveTooltipColors = (
  theme: Theme,
  appearance: CustomTooltipAppearance,
): IResolvedTooltipColors => {
  switch (appearance) {
    case "brand":
      return {
        backgroundColor: theme?.colorBrandBackground,
        color: theme?.colorNeutralForegroundOnBrand,
        borderColor: theme?.colorBrandStroke1,
      };

    case "subtle":
      return {
        backgroundColor: theme?.colorNeutralBackground2,
        color: theme?.colorNeutralForeground1,
        borderColor: theme?.colorNeutralStroke2,
      };

    case "normal":
      return {
        backgroundColor: theme?.colorNeutralBackground1,
        color: theme?.colorNeutralForeground1,
        borderColor: theme?.colorNeutralStroke2,
      };

    case "inverted":
    default:
      return {
        backgroundColor: theme?.colorNeutralBackgroundStatic,
        color: theme?.colorNeutralForegroundStaticInverted,
        borderColor: theme?.colorTransparentStroke,
      };
  }
};

const toCssSize = (
  value: number | string | undefined,
  fallback: string,
): string => {
  if (typeof value === "number") {
    return `${value}px`;
  }

  return value ?? fallback;
};

/**
 * Fluent UI v9 tooltip with explicit, portal-safe theme styling.
 *
 * The theme is resolved from SPFxControlsProvider and applied directly to the
 * tooltip content slot rendered in a portal.
 */
export const CustomTooltip: React.FC<
  ICustomTooltipProps
> = ({
  content,
  children,
  appearance = "normal",
  contentClassName,
  contentStyle,
  maxWidth = 320,
  contentPadding = "6px 12px",
  zIndex,
  relationship = "description",
  withArrow = false,
  ...tooltipProps
}) => {
  const themeContext = useSPFxTheme();
  if (!themeContext) {
    throw new Error("CustomTooltip must be rendered within SPFxControlsProvider.");
  }
  const { theme } = themeContext;

  const colors = React.useMemo(
    () => resolveTooltipColors(theme, appearance),
    [appearance, theme],
  );
 
  const resolvedContentStyle =
    React.useMemo<React.CSSProperties>(
      () => ({
        boxSizing: "border-box",
        maxWidth: toCssSize(maxWidth, "320px"),
        padding: toCssSize(
          contentPadding,
          "6px 12px",
        ),
        color: colors.color,
        backgroundColor: colors.backgroundColor,
        border: `1px solid ${colors.borderColor}`,
        borderRadius: theme?.borderRadiusMedium,
        boxShadow: theme?.shadow16,
        fontFamily: theme?.fontFamilyBase,
        fontSize: theme?.fontSizeBase200,
        lineHeight: theme?.lineHeightBase200,
        overflowWrap: "break-word",
        ...(typeof zIndex === "number"
          ? { zIndex }
          : {}),
        ...contentStyle,
      }),
      [
        colors.backgroundColor,
        colors.borderColor,
        colors.color,
        contentPadding,
        contentStyle,
        maxWidth,
        theme?.borderRadiusMedium,
        theme?.fontFamilyBase,
        theme?.fontSizeBase200,
        theme?.lineHeightBase200,
        theme?.shadow16,
        zIndex,
      ],
    );

  return (
    <Tooltip
      {...tooltipProps}
      appearance={
        appearance === "inverted"
          ? "inverted"
          : "normal"
      }
      relationship={relationship}
      withArrow={withArrow}
      content={{
        children: content,
        className: contentClassName,
        style: resolvedContentStyle,
      }}
    >
      {children}
    </Tooltip>
  );
};

CustomTooltip.displayName = "CustomTooltip";
