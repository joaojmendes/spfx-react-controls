import * as React from "react";
import { ProgressBar, mergeClasses } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useProgressStrings } from "../../hooks/useLocalizationStrings";
import {
  IProgressAction,
  IProgressProps,
  ProgressActionState,
} from "./IProgressProps";
import { useProgressStyles } from "./useProgressStyles";
import { ProgressActionItem } from "./ProgressActionItem";

const MIN_ACTION_INDEX = 0;
const COMPLETE_PERCENT = 100;
const DEFAULT_PERCENT = 0;

const clampActionIndex = (index: number | undefined, total: number): number => {
  if (index === undefined || index < MIN_ACTION_INDEX) return MIN_ACTION_INDEX;
  return Math.min(index, total);
};

const getActionState = (
  action: IProgressAction,
  index: number,
  currentActionIndex: number,
): ProgressActionState => {
  if (action.hasError && index <= currentActionIndex) {
    return ProgressActionState.errored;
  }

  if (index === currentActionIndex) {
    return ProgressActionState.inProgress;
  }

  if (index < currentActionIndex) {
    return ProgressActionState.finished;
  }

  return ProgressActionState.notStarted;
};

/**
 * Shows progress of multiple sequentially executed actions.
 *
 * The control only renders the actions, the overall progress indicator, and
 * the action states. The host executes the actions in sequence and updates
 * `currentActionIndex` after each of them.
 */
export const Progress: React.FC<IProgressProps> = React.memo(
  ({
    title,
    showOverallProgress = true,
    showIndeterminateOverallProgress = false,
    hideNotStartedActions = false,
    actions,
    currentActionIndex = 0,
    height,
    longRunningText,
    longRunningTextDisplayDelay = 0,
    successIcon,
    errorIcon,
    inProgressIcon,
    strings: stringsOverride,
    className,
    headerClassName,
    actionsContainerClassName,
    actionClassName,
    style,
  }) => {
    const styles = useProgressStyles();
    const defaultStrings = useProgressStrings();
    const strings = React.useMemo(
      () => ({ ...defaultStrings, ...stringsOverride }),
      [defaultStrings, stringsOverride],
    );

    const totalActions = actions.length;
    const actionIndex = clampActionIndex(currentActionIndex, totalActions);
    const isComplete = totalActions > 0 && actionIndex >= totalActions;

    const percentage =
      totalActions === 0
        ? DEFAULT_PERCENT
        : Math.round((actionIndex / totalActions) * COMPLETE_PERCENT);
    const percentText = strings.percentComplete.replace(
      "{0}",
      String(percentage),
    );
    const isIndeterminate = showIndeterminateOverallProgress && !isComplete;

    const [showLongRunningText, setShowLongRunningText] =
      React.useState<boolean>(
        () =>
          Boolean(longRunningText) &&
          !longRunningTextDisplayDelay &&
          !isComplete,
      );

    React.useEffect(() => {
      if (!longRunningText || isComplete) {
        setShowLongRunningText(false);
        return;
      }

      if (!longRunningTextDisplayDelay) {
        setShowLongRunningText(true);
        return;
      }

      setShowLongRunningText(false);
      const timer = window.setTimeout(
        () => setShowLongRunningText(true),
        longRunningTextDisplayDelay,
      );
      return () => window.clearTimeout(timer);
    }, [longRunningText, longRunningTextDisplayDelay, isComplete]);

    const actionsToRender = React.useMemo(
      () =>
        actions
          .map((action, index) => ({ action, index }))
          .filter(
            ({ index }) => !hideNotStartedActions || index <= actionIndex,
          ),
      [actions, actionIndex, hideNotStartedActions],
    );

    const showHeader =
      Boolean(title) || showOverallProgress || showLongRunningText;
    const rootLabel = title ?? strings.actions;

    return (
      <Stack
        direction="vertical"
        gap="m"
        className={mergeClasses(styles.root, className)}
        style={{ ...(height ? { height } : {}), ...style }}
        role="group"
        aria-label={rootLabel}
      >
        {showHeader && (
          <Stack
            direction="vertical"
            gap="xs"
            className={mergeClasses(styles.header, headerClassName)}
          >
            {title && (
              <TypographyControl
                as="h3"
                fontSize="m"
                fontWeight="semibold"
                className={styles.title}
                wrap
              >
                {title}
              </TypographyControl>
            )}

            {showOverallProgress && (
              <Stack
                direction="vertical"
                gap="xxs"
                className={styles.progressGroup}
              >
                <ProgressBar
                  className={styles.progressBar}
                  value={isIndeterminate ? undefined : percentage}
                  max={COMPLETE_PERCENT}
                  aria-label={strings.overallProgress}
                  aria-valuetext={isIndeterminate ? undefined : percentText}
                />
                {!isIndeterminate && (
                  <TypographyControl fontSize="xs" className={styles.percent}>
                    {percentText}
                  </TypographyControl>
                )}
              </Stack>
            )}

            {showLongRunningText && (
              <TypographyControl
                fontSize="xs"
                className={styles.longRunningText}
                wrap
              >
                {longRunningText}
              </TypographyControl>
            )}
          </Stack>
        )}

        <Stack
          direction="vertical"
          gap="m"
          className={mergeClasses(
            styles.actionsContainer,
            height ? styles.actionsContainerScrollable : undefined,
            actionsContainerClassName,
          )}
          role="list"
          aria-label={strings.actions}
        >
          {actionsToRender.map(({ action, index }) => (
            <ProgressActionItem
              key={index}
              title={action.title}
              subActionsTitles={action.subActionsTitles}
              hasError={action.hasError}
              errorMessage={action.errorMessage}
              state={getActionState(action, index, actionIndex)}
              index={index}
              total={totalActions}
              strings={strings}
              successIcon={successIcon}
              errorIcon={errorIcon}
              inProgressIcon={inProgressIcon}
              className={actionClassName}
            />
          ))}
        </Stack>
      </Stack>
    );
  },
);

Progress.displayName = "Progress";
