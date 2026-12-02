import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ITeamChannelPickerStyles {
  root: string;
  label: string;
  channelIcon: string;
}

export function useTeamChannelPickerStyles(): ITeamChannelPickerStyles {
  return {
    root: css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalXS,
      minWidth: 0,
    }),
    label: css({
      color: tokens.colorNeutralForeground1,
    }),
    channelIcon: css({
      color: tokens.colorBrandForeground1,
      flexShrink: 0,
      fontSize: tokens.fontSizeBase500,
      lineHeight: 1,
    }),
  };
}

