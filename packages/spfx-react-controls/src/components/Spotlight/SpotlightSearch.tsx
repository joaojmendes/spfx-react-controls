import * as React from "react";
import { useRef, useState, useEffect } from "react";
import { useStore, useAtomValue } from "jotai";

import { Stack } from "../Stack";
import { SearchControl } from "../SearchControl";

import { spotlightActions, queryAtom } from "./useSpotlight";
import { useSpotlightStyles } from "./useSpotlightStyles";
import { useSpotlightStrings } from "../../hooks/useLocalizationStrings";
import type { ISpotlightSearchProps } from "./ISpotlightProps";
import { css } from "@emotion/css";

/** Search input for the Spotlight command palette */
export const SpotlightSearch = React.memo<ISpotlightSearchProps>(
  function SpotlightSearch({
    placeholder,
    size = "large",
    onKeyDown,
    onChange,
    className,
  }) {
    const store = useStore();
    const query = useAtomValue(queryAtom);
    const styles = useSpotlightStyles();
    const strings = useSpotlightStrings();
    const [isComposing, setIsComposing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const isComposingRef = useRef(isComposing);

    const resolvedPlaceholder = placeholder || strings.searchPlaceholder;

    const handleChange = React.useCallback(
      (value: string) => {
        spotlightActions.setQuery(value, store);
        onChange?.(value);
      },
      [store, onChange],
    );

    // Keep ref in sync for use in event listeners
    isComposingRef.current = isComposing;

    // Attach event handlers via ref (Stack doesn't support event handler props)
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        onKeyDown?.(event as unknown as React.KeyboardEvent<HTMLInputElement>);
        if (isComposingRef.current) return;

        if (event.key === "ArrowDown") {
          event.preventDefault();
          spotlightActions.selectNextAction(store);
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          spotlightActions.selectPreviousAction(store);
        }

        if (event.key === "Enter") {
          event.preventDefault();
          spotlightActions.triggerSelectedAction(store);
        }
      };

      const handleCompositionStart = () => setIsComposing(true);
      const handleCompositionEnd = () => setIsComposing(false);

      el.addEventListener("keydown", handleKeyDown);
      el.addEventListener("compositionstart", handleCompositionStart);
      el.addEventListener("compositionend", handleCompositionEnd);

      return () => {
        el.removeEventListener("keydown", handleKeyDown);
        el.removeEventListener("compositionstart", handleCompositionStart);
        el.removeEventListener("compositionend", handleCompositionEnd);
      };
    }, [onKeyDown, store]);

    return (
      <Stack
        ref={containerRef}
        className={`${styles.search}${className ? ` ${className}` : ""}`}
      >
        <SearchControl
          value={query}
          onChange={handleChange}
          placeholder={resolvedPlaceholder}
          size={size}
          shape="circular"
          className={css({ maxWidth: "100% !important" })}
        />
      </Stack>
    );
  },
);
