import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export const useEmailListStyles = () => {
  return {
    root: css({
      overflowY: "auto",
      overflowX: "hidden",
      scrollbarWidth: "thin",
      scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3}`,
      "&::-webkit-scrollbar": {
        width: "3px",
        height: "3px",
      },
      "&::-webkit-scrollbar-track": {
        background: tokens.colorNeutralBackground3,
        borderRadius: tokens.borderRadiusMedium,
      },
      "&::-webkit-scrollbar-thumb": {
        background: tokens.colorBrandBackground,
        borderRadius: tokens.borderRadiusMedium,
      },
      "&::-webkit-scrollbar-thumb:hover": {
        background: tokens.colorBrandBackgroundHover,
      },
    }),
  };
};
