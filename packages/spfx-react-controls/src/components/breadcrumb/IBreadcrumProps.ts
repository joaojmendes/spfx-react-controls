import { IBreadcrumbItem } from "./IBreadcrumItem";
import { Theme } from "@fluentui/react-components";
import type { CSSProperties } from "react";

export interface IBreadcrumbItemStyles {
  button?: CSSProperties;
  text?: CSSProperties;
  icon?: CSSProperties;
  separator?: CSSProperties;
}

export interface IBreadcrumbProps {
  items: IBreadcrumbItem[];
  maxWidth?: number | string;
  styles?: CSSProperties;
  itemStyles?: IBreadcrumbItemStyles;
  className?: string;
  theme?: Theme; // Optional — inherits parent FluentProvider theme when omitted
  size?: 'small' | 'medium' | 'large'; // Add size property
  currentIndex?: number; // Specify the current item index
}
