import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ITeamPickerStyles {
  root: string;
  teamIcon: string;
  label: string;
}

export function useTeamPickerStyles(): ITeamPickerStyles {
  return {
    root: css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalXS,
      minWidth: 0,
    }),
    teamIcon: css({
      color: tokens.colorBrandForeground1,
      flexShrink: 0,
      fontSize: tokens.fontSizeBase500,
      lineHeight: 1,
    }),
    label: css({
      color: tokens.colorNeutralForeground1,
    }),
  };
}

