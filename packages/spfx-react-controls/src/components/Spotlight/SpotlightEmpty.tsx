import * as React from "react";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";

import type { ISpotlightEmptyProps } from "./ISpotlightProps";

/** Displayed when no actions match the current query */
export const SpotlightEmpty = React.memo<ISpotlightEmptyProps>(
  function SpotlightEmpty({ children, className }) {
    return (
      <Stack
        direction="vertical"
        alignItems="center"
        justifyContent="center"
        padding="l"
        className={className}
      >
        <TypographyControl as="p" fontSize="s" color="dimmed">
          {children}
        </TypographyControl>
      </Stack>
    );
  },
);
