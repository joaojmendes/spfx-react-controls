import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ISecurityTrimmedControlStyles {
  root: string;
  loading: string;
}

export function useSecurityTrimmedControlStyles(): ISecurityTrimmedControlStyles {
  return {
    root: css({
      boxSizing: "border-box",
      width: "100%",
      minWidth: 0,
    }),
    loading: css({
      minHeight: tokens.spacingVerticalXXXL,
    }),
  };
}

