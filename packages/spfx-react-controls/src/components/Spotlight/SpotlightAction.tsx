import * as React from "react";
import { useMemo } from "react";
import { useStore, useAtomValue } from "jotai";

import { Button } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";

import {
  spotlightActions,
  queryAtom,
  closeOnActionTriggerAtom,
} from "./useSpotlight";
import { useSpotlightStyles } from "./useSpotlightStyles";
import type { ISpotlightActionProps } from "./ISpotlightProps";

/** Highlight matching portions of text */
function HighlightText({
  text,
  query,
  highlightClassName,
}: {
  text: string;
  query: string;
  highlightClassName: string;
}) {
  if (!query.trim()) {
    return <>{text}</>;
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className={highlightClassName}>
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

/** A single action item in the Spotlight command palette */
export const SpotlightAction = React.memo<ISpotlightActionProps>(
  function SpotlightAction({
    label,
    description,
    leftSection,
    rightSection,
    children,
    highlightQuery = false,
    closeSpotlightOnTrigger,
    onClick,
    className,
  }) {
    const store = useStore();
    const query = useAtomValue(queryAtom);
    const closeOnAction = useAtomValue(closeOnActionTriggerAtom);
    const styles = useSpotlightStyles();

    const handleClick = useMemo(
      () =>
        (event: React.MouseEvent<HTMLButtonElement & HTMLAnchorElement>) => {
          onClick?.(event);
          if (closeSpotlightOnTrigger ?? closeOnAction) {
            spotlightActions.close(store);
          }
        },
      [onClick, closeSpotlightOnTrigger, closeOnAction, store],
    );

    const handleMouseDown = useMemo(
      () =>
        (event: React.MouseEvent<HTMLButtonElement & HTMLAnchorElement>) => {
          event.preventDefault();
        },
      [],
    );

    const labelNode = useMemo(() => {
      if (!label) return null;
      if (highlightQuery && typeof label === "string") {
        return (
          <TypographyControl as="span" fontSize="m" fontWeight="regular">
            <HighlightText
              text={label}
              query={query}
              highlightClassName={styles.highlight}
            />
          </TypographyControl>
        );
      }
      return (
        <TypographyControl as="span" fontSize="m" fontWeight="regular">
          {label}
        </TypographyControl>
      );
    }, [label, highlightQuery, query, styles.highlight]);

    return (
      <Button
        data-spotlight-action
        role="option"
        appearance="subtle"
        className={`${styles.action}${className ? ` ${className}` : ""}`}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        tabIndex={-1}
      >
        {children || (
          <>
            {leftSection && (
              <Stack
                direction="horizontal"
                alignItems="start"
                justifyContent="start"
                className={styles.actionSectionLeft}
              >
                {leftSection}
              </Stack>
            )}
            <Stack
              direction="vertical"
              gap="none"
              className={styles.actionBody}
            >
              {labelNode}
              {description && (
                <TypographyControl
                  as="span"
                  fontSize="xs"
                  color="dimmed"
                  className={styles.actionDescription}
                  numberOfLines={1}
                >
                  {description}
                </TypographyControl>
              )}
            </Stack>
            {rightSection && (
              <Stack
                direction="horizontal"
                alignItems="center"
                justifyContent="center"
                className={styles.actionSectionRight}
              >
                {rightSection}
              </Stack>
            )}
          </>
        )}
      </Button>
    );
  },
);
