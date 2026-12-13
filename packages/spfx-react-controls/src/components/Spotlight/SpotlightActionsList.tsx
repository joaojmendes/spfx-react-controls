import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "jotai";

import { Stack } from "../Stack";
import { spotlightActions } from "./useSpotlight";
import { useSpotlightStyles } from "./useSpotlightStyles";
import type { ISpotlightActionsListProps } from "./ISpotlightProps";
import { useSpotlightStrings } from "../../localization";

/** Scrollable container for spotlight actions */
export const SpotlightActionsList = React.memo<ISpotlightActionsListProps>(
  function SpotlightActionsList({ children, className, id }) {
    const store = useStore();
    const styles = useSpotlightStyles();
    const strings = useSpotlightStrings();
    const [generatedId] = useState(() =>
      Math.random().toString(36).slice(2, 9),
    );
    const listId = id || `spotlight-${generatedId}`;
    const listRef = useRef<HTMLDivElement>(null);

    // Set semantic attributes via ref (Stack doesn't support id/role/aria-label)
    useEffect(() => {
      const el = listRef.current;
      if (el) {
        el.id = listId;
        el.setAttribute("role", "listbox");
        el.setAttribute(
          "aria-label",
          strings.actions ?? strings.searchAriaLabel,
        );
      }
    }, [listId, strings.actions, strings.searchAriaLabel]);

    useEffect(() => {
      spotlightActions.setListId(listId, store);
      return () => spotlightActions.setListId("", store);
    }, [listId, store]);

    return (
      <Stack
        ref={listRef}
        direction="vertical"
        padding="xs"
        className={`${styles.actionsList}${className ? ` ${className}` : ""}`}
      >
        {children}
      </Stack>
    );
  },
);
