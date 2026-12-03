import { useEffect, useState, type ReactElement } from 'react';
import { mergeClasses, ProgressBar, tokens } from '@fluentui/react-components';
import { CheckmarkCircle16Filled, Circle16Regular, ErrorCircle16Filled } from '@fluentui/react-icons';
import { useLocalization, useProgressStrings } from '../../hooks/useLocalizationStrings';
import { RenderSpinner } from '../RenderSpninner';
import { StackV2 as Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import type { IProgressProps } from './IProgressProps';
import { useProgressStyles } from './useProgressStyles';

const NOT_STARTED = -1;

const statusColors = {
  pending: tokens.colorNeutralForeground3,
  running: tokens.colorBrandForeground1,
  succeeded: tokens.colorStatusSuccessForeground1,
  failed: tokens.colorStatusDangerForeground1,
};

/** Displays the progress of a caller-managed sequence of actions. */
export function Progress({
  title,
  actions,
  currentActionIndex = NOT_STARTED,
  showOverallProgress = true,
  showIndeterminateOverallProgress = false,
  hideNotStartedActions = false,
  height,
  longRunningText,
  longRunningTextDisplayDelay = 0,
  className,
  headerClassName,
  actionsContainerClassName,
  actionClassName,
  style,
  successIcon,
  errorIcon,
  inProgressIcon,
  strings: stringOverrides,
}: IProgressProps): ReactElement {
  const styles = useProgressStyles();
  const locale = useLocalization()?.locale;
  const strings = { ...useProgressStrings(), ...stringOverrides };
  const actionIndex = Number.isInteger(currentActionIndex)
    ? Math.max(NOT_STARTED, Math.min(currentActionIndex, actions.length))
    : NOT_STARTED;
  const currentAction = actions[actionIndex];
  const isComplete = actions.length > 0 && actionIndex === actions.length;
  const isRunning = !!currentAction && !currentAction.hasError;
  const hasFailed = isComplete ? actions.some((action) => action.hasError) : !!currentAction?.hasError;
  const progress = actions.length === 0 ? 0 : Math.max(0, actionIndex) / actions.length;
  const isIndeterminate = isRunning && showIndeterminateOverallProgress;
  const displayedActions = hideNotStartedActions ? actions.slice(0, actionIndex + 1) : actions;
  const delay = Number.isFinite(longRunningTextDisplayDelay) ? longRunningTextDisplayDelay : 0;
  const [noticeReady, setNoticeReady] = useState(false);

  useEffect(() => {
    setNoticeReady(false);
    if (!isRunning || !longRunningText || delay <= 0) return;

    const timer = setTimeout(() => setNoticeReady(true), delay);
    return () => clearTimeout(timer);
  }, [delay, isRunning, longRunningText]);

  const notice = isRunning && (delay <= 0 || noticeReady) ? longRunningText : undefined;
  const showBar = showOverallProgress && actions.length > 0;
  const icons = {
    pending: <Circle16Regular />,
    running: inProgressIcon ?? <RenderSpinner size="extra-tiny" style={{ width: '100%', height: '100%' }} />,
    succeeded: successIcon ?? <CheckmarkCircle16Filled />,
    failed: errorIcon ?? <ErrorCircle16Filled />,
  };

  return (
    <Stack className={className} style={style} height={height} gap="m">
      {(title || showBar || notice) && (
        <Stack className={mergeClasses(styles.header, headerClassName)} gap="s">
          {(title || (showBar && !isIndeterminate)) && (
            <Stack direction="horizontal" alignItems="baseline" gap="s" wrap>
              {title && (
                <TypographyControl fontSize="m" fontWeight="semibold" className={styles.detail}>
                  {title}
                </TypographyControl>
              )}
              {showBar && !isIndeterminate && (
                <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2} style={{ marginInlineStart: 'auto' }}>
                  {new Intl.NumberFormat(locale, { style: 'percent' }).format(progress)}
                </TypographyControl>
              )}
            </Stack>
          )}
          {showBar && (
            <ProgressBar
              aria-label={title || strings.overallProgress}
              value={isIndeterminate ? undefined : progress}
              color={hasFailed ? 'error' : isComplete ? 'success' : 'brand'}
            />
          )}
          {notice && (
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2} className={styles.detail}>
              {notice}
            </TypographyControl>
          )}
        </Stack>
      )}
      {displayedActions.length > 0 && (
        <Stack
          className={mergeClasses(styles.actions, actionsContainerClassName)}
          role="list"
          aria-label={strings.actions}
          gap="xs"
          overflow={height !== undefined ? 'auto' : undefined}
          tabIndex={height !== undefined ? 0 : undefined}
        >
          {displayedActions.map((action, index) => {
            const isCurrent = index === actionIndex;
            const status = index > actionIndex
              ? 'pending'
              : action.hasError ? 'failed' : isCurrent ? 'running' : 'succeeded';
            const color = statusColors[status];
            const background = isCurrent
              ? status === 'failed' ? tokens.colorStatusDangerBackground1 : tokens.colorNeutralBackground3
              : undefined;

            return (
              <Stack
                key={index}
                className={actionClassName}
                role="listitem"
                aria-current={isCurrent ? 'step' : undefined}
                direction="horizontal"
                alignItems="flex-start"
                gap="s"
                padding="s"
                background={background}
                style={{ borderRadius: tokens.borderRadiusMedium }}
              >
                <Stack aria-hidden alignItems="center" justifyContent="center" className={styles.icon} style={{ color }}>
                  {icons[status]}
                </Stack>
                <Stack gap="xs" className={styles.detail} style={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="horizontal" gap="xs" justifyContent="space-between" alignItems="baseline" wrap>
                    <TypographyControl fontSize="s" fontWeight="semibold">
                      {action.title}
                    </TypographyControl>
                    <TypographyControl fontSize="xs" color={color}>
                      {strings[status]}
                    </TypographyControl>
                  </Stack>
                  {action.subActionsTitles?.map((subAction, subActionIndex) => (
                    <TypographyControl key={subActionIndex} fontSize="xs" color={tokens.colorNeutralForeground2}>
                      {subAction}
                    </TypographyControl>
                  ))}
                  {status === 'failed' && action.errorMessage && (
                    <TypographyControl fontSize="s" color={color}>
                      {action.errorMessage}
                    </TypographyControl>
                  )}
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      )}
      <Stack role="status" aria-atomic="true" className={styles.liveRegion}>
        {currentAction && (
          <TypographyControl>
            {currentAction.title}. {currentAction.hasError ? strings.failed : strings.running}.
            {currentAction.hasError && currentAction.errorMessage && ` ${currentAction.errorMessage}`}
            {notice && ` ${notice}`}
          </TypographyControl>
        )}
        {isComplete && (
          <TypographyControl>{hasFailed ? strings.completedWithErrors : strings.succeeded}</TypographyControl>
        )}
      </Stack>
    </Stack>
  );
}
