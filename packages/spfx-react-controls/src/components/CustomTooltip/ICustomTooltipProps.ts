import type * as React from "react";
import type { TooltipProps } from "@fluentui/react-components";

export type CustomTooltipAppearance =
  | "normal"
  | "inverted"
  | "brand"
  | "subtle";

export interface ICustomTooltipProps
  extends Omit<
    TooltipProps,
    "appearance" | "children" | "content"
  > {
  /**
   * Tooltip content.
   */
  content: React.ReactNode;

  /**
   * A single element that can accept the event and accessibility properties
   * injected by Fluent UI Tooltip.
   */
  children: React.ReactElement;

  /**
   * Custom appearance supplied by this control.
   *
   * @default "inverted"
   */
  appearance?: CustomTooltipAppearance;

  /**
   * Optional class applied to the tooltip content slot.
   */
  contentClassName?: string;

  /**
   * Additional inline styles merged after the generated theme styles.
   */
  contentStyle?: React.CSSProperties;

  /**
   * Maximum tooltip width.
   *
   * @default 320
   */
  maxWidth?: number | string;

  /**
   * Tooltip content padding.
   *
   * @default "6px 12px"
   */
  contentPadding?: number | string;

  /**
   * Optional z-index for the portal-rendered tooltip.
   */
  zIndex?: number;
}
