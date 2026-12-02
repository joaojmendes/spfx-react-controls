import * as React from "react";

import { useSpotlightStyles } from "./useSpotlightStyles";
import type { ISpotlightFooterProps } from "./ISpotlightProps";
import { Stack } from "../stack";
import { tokens } from "@fluentui/react-components";

/** Optional footer section at the bottom of the Spotlight */
export const SpotlightFooter = React.memo<ISpotlightFooterProps>(
  function SpotlightFooter({ children, className }) {
    const styles = useSpotlightStyles();

    return (
      <Stack
        padding={`${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`}
        className={`${styles.footer}${className ? ` ${className}` : ""}`}
      >
        {children}
      </Stack>
    );
  },
);
