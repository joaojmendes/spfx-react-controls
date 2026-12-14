import * as React from "react";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";

import { useSpotlightStyles } from "./useSpotlightStyles";
import type { ISpotlightActionsGroupProps } from "./ISpotlightProps";

/** A labeled group of spotlight actions */
export const SpotlightActionsGroup = React.memo<ISpotlightActionsGroupProps>(
  function SpotlightActionsGroup({ label, children, className }) {
    const styles = useSpotlightStyles();

    return (
      <Stack
        direction="vertical"
        className={`${styles.actionsGroup}${className ? ` ${className}` : ""}`}
      >
        {label && (
          <TypographyControl
            as="span"
            fontSize="xs"
            fontWeight="bold"
            color="dimmed"
            className={styles.actionsGroupLabel}
          >
            {label}
          </TypographyControl>
        )}
        {children}
      </Stack>
    );
  },
);
