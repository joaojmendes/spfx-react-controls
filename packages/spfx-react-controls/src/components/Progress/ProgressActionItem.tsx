import * as React from "react";
import { Spinner, mergeClasses } from "@fluentui/react-components";
import {
  CheckmarkCircleFilled,
  Circle12Regular,
  ErrorCircleFilled,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import {
  IProgressActionItemProps,
  ProgressActionState,
} from "./IProgressProps";
import { useProgressActionStyles } from "./useProgressActionStyles";

const STATE_LABEL_KEY: Record<
  ProgressActionState,
  "notStarted" | "inProgress" | "finished" | "errored"
> = {
  [ProgressActionState.notStarted]: "notStarted",
  [ProgressActionState.inProgress]: "inProgress",
  [ProgressActionState.finished]: "finished",
  [ProgressActionState.errored]: "errored",
};

/**
 * Renders a single action row of the `Progress` control.
 * @internal
 */
export const ProgressActionItem: React.FC<IProgressActionItemProps> =
  React.memo(
    ({
      title,
      subActionsTitles,
      errorMessage,
      state,
      index,
      total,
      strings,
      successIcon,
      errorIcon,
      inProgressIcon,
      className,
      style,
    }) => {
      const styles = useProgressActionStyles();
      const isInactive = state === ProgressActionState.notStarted;

      const stateLabel =
        strings[STATE_LABEL_KEY[state]] ?? STATE_LABEL_KEY[state];
      const actionLabel = strings.actionLabel
        .replace("{0}", String(index + 1))
        .replace("{1}", String(total))
        .replace("{2}", title);

      const iconClassName =
        state === ProgressActionState.finished
          ? styles.successIcon
          : state === ProgressActionState.errored
            ? styles.errorIcon
            : state === ProgressActionState.inProgress
              ? styles.spinner
              : styles.inactiveIcon;

      const renderIcon = (): React.ReactNode => {
        switch (state) {
          case ProgressActionState.finished:
            return successIcon ?? <CheckmarkCircleFilled />;
          case ProgressActionState.errored:
            return errorIcon ?? <ErrorCircleFilled />;
          case ProgressActionState.inProgress:
            return inProgressIcon ?? <Spinner size="extra-tiny" />;
          default:
            return <Circle12Regular />;
        }
      };

      return (
        <Stack
          direction="vertical"
          gap="xs"
          role="listitem"
          data-state={state}
          aria-label={`${actionLabel}. ${stateLabel}`}
          {...(state === ProgressActionState.inProgress
            ? { "aria-current": "step" as const }
            : {})}
          className={mergeClasses(styles.action, className)}
          style={style}
        >
          <Stack
            direction="horizontal"
            alignItems="flex-start"
            gap="s"
            className={styles.header}
          >
            <Stack
              direction="horizontal"
              alignItems="center"
              justifyContent="center"
              className={mergeClasses(styles.icon, iconClassName)}
              aria-hidden="true"
            >
              {renderIcon()}
            </Stack>

            <TypographyControl
              fontSize="m"
              fontWeight={isInactive ? "regular" : "semibold"}
              className={mergeClasses(
                styles.label,
                isInactive ? styles.inactiveLabel : undefined,
              )}
              wrap
              block
            >
              {title}
            </TypographyControl>
          </Stack>

          {subActionsTitles && subActionsTitles.length > 0 && (
            <Stack direction="vertical" gap="xxs" className={styles.subActions}>
              {subActionsTitles.map((subActionTitle, subIndex) => (
                <TypographyControl
                  key={subIndex}
                  fontSize="xs"
                  className={styles.subActionLabel}
                  wrap
                  block
                >
                  {subActionTitle}
                </TypographyControl>
              ))}
            </Stack>
          )}

          {state === ProgressActionState.errored && errorMessage && (
            <TypographyControl
              fontSize="xs"
              className={styles.errorMessage}
              wrap
              block
            >
              {errorMessage}
            </TypographyControl>
          )}
        </Stack>
      );
    },
  );

ProgressActionItem.displayName = "ProgressActionItem";
