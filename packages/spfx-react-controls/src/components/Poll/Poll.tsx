import * as React from "react";
import { cx } from "@emotion/css";
import { Button } from "@fluentui/react-components";
import {
  ArrowRightRegular,
  CheckmarkCircleFilled,
  PollRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { IPollProps, IPollOption } from "./IPollProps";
import { usePollStyles } from "./usePollStyles";

export const Poll: React.FC<IPollProps> = ({
  question,
  description,
  icon,
  options,
  selectedKey,
  showResultsBeforeVote = false,
  onVote,
  disabled = false,
  className,
  style,
}) => {
  const styles = usePollStyles();

  const [pendingKey, setPendingKey] = React.useState<string | undefined>(
    selectedKey,
  );
  const [votedKey, setVotedKey] = React.useState<string | undefined>(
    selectedKey,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const totalVotes = React.useMemo(
    () => options.reduce((sum, option) => sum + option.votes, 0),
    [options],
  );

  const hasVoted = !!votedKey;
  const showResults = hasVoted || showResultsBeforeVote;

  const handleSelect = React.useCallback(
    (option: IPollOption): void => {
      if (disabled || option.disabled || hasVoted || submitting) return;
      setPendingKey(option.key);
    },
    [disabled, hasVoted, submitting],
  );

  const handleSubmit = React.useCallback(async (): Promise<void> => {
    if (!pendingKey || disabled || submitting) return;
    const option = options.find((candidate) => candidate.key === pendingKey);
    if (!option) return;

    setSubmitting(true);
    try {
      await onVote?.(pendingKey, option);
      setVotedKey(pendingKey);
    } finally {
      setSubmitting(false);
    }
  }, [disabled, onVote, options, pendingKey, submitting]);

  const getPercentage = (votes: number): number => {
    if (totalVotes === 0) return 0;
    return Math.round((votes / totalVotes) * 100);
  };

  return (
    <Stack
      direction="vertical"
      gap="xl"
      className={cx(styles.root, className)}
      style={style}
      role="group"
      aria-label={question}
    >
      <Stack
        direction="horizontal"
        alignItems="flex-start"
        gap="m"
        className={styles.header}
      >
        <Stack
          direction="horizontal"
          alignItems="center"
          justifyContent="center"
          className={styles.iconBadge}
          aria-hidden="true"
        >
          {icon ?? <PollRegular />}
        </Stack>

        <Stack direction="vertical" gap="xs" className={styles.headerCopy}>
          <TypographyControl
            fontSize="l"
            fontWeight="bold"
            className={styles.question}
            block
          >
            {question}
          </TypographyControl>
          {description && (
            <TypographyControl
              fontSize="m"
              className={styles.description}
              block
            >
              {description}
            </TypographyControl>
          )}
        </Stack>
      </Stack>

      {!showResults && (
        <Stack
          direction="vertical"
          gap="s"
          role="radiogroup"
          aria-label={question}
          className={styles.optionList}
        >
          {options.map((option) => {
            const isSelected = option.key === pendingKey;
            const isDisabled = disabled || option.disabled || submitting;

            return (
              <Stack
                key={option.key}
                direction="horizontal"
                alignItems="center"
                gap="m"
                role="radio"
                aria-checked={isSelected}
                aria-disabled={isDisabled}
                tabIndex={isDisabled ? -1 : 0}
                className={cx(
                  styles.option,
                  isSelected && styles.optionSelected,
                  isDisabled && styles.optionDisabled,
                )}
                onClick={() => handleSelect(option)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleSelect(option);
                  }
                }}
              >
                <Stack
                  direction="horizontal"
                  alignItems="center"
                  justifyContent="center"
                  className={cx(
                    styles.radio,
                    isSelected && styles.radioSelected,
                  )}
                  aria-hidden="true"
                >
                  {isSelected && (
                    <Stack className={styles.radioDot} aria-hidden="true" />
                  )}
                </Stack>
                <TypographyControl
                  fontSize="m"
                  className={styles.optionLabel}
                  block
                >
                  {option.text}
                </TypographyControl>
                {isSelected && (
                  <CheckmarkCircleFilled
                    className={styles.optionCheck}
                    aria-hidden="true"
                  />
                )}
              </Stack>
            );
          })}
        </Stack>
      )}

      {showResults && (
        <Stack
          direction="vertical"
          gap="l"
          className={styles.results}
          aria-live="polite"
        >
          {options.map((option) => {
            const percentage = getPercentage(option.votes);
            const isMine = option.key === votedKey;

            return (
              <Stack
                key={option.key}
                direction="vertical"
                gap="s"
                className={styles.resultRow}
              >
                <Stack
                  direction="horizontal"
                  justifyContent="space-between"
                  alignItems="center"
                  gap="m"
                  className={styles.resultHeader}
                >
                  <Stack
                    direction="horizontal"
                    alignItems="center"
                    gap="xs"
                    className={styles.resultLabel}
                  >
                    <TypographyControl
                      fontSize="m"
                      fontWeight={isMine ? "semibold" : "regular"}
                      className={styles.optionLabel}
                      block
                    >
                      {option.text}
                    </TypographyControl>
                    {isMine && (
                      <CheckmarkCircleFilled
                        className={styles.optionCheck}
                        aria-hidden="true"
                      />
                    )}
                  </Stack>
                  <TypographyControl
                    fontSize="m"
                    fontWeight="semibold"
                    className={styles.resultPercent}
                  >
                    {percentage}%
                  </TypographyControl>
                </Stack>

                <Stack
                  className={styles.barTrack}
                  role="progressbar"
                  aria-label={`${option.text}: ${percentage}%`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percentage}
                >
                  <Stack
                    className={cx(
                      styles.barFill,
                      isMine && styles.barFillSelected,
                    )}
                    style={{ width: `${percentage}%` }}
                    aria-hidden="true"
                  />
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      )}

      <Stack
        direction="horizontal"
        justifyContent="space-between"
        alignItems="center"
        gap="m"
        wrap
        className={styles.footer}
      >
        <TypographyControl fontSize="m" className={styles.totalVotes}>
          {totalVotes} vote{totalVotes === 1 ? "" : "s"}
        </TypographyControl>

        {!hasVoted && !showResultsBeforeVote && (
          <Button
            appearance="primary"
            size="medium"
            className={styles.voteButton}
            icon={submitting ? undefined : <ArrowRightRegular />}
            disabled={!pendingKey || disabled || submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Submitting…" : "Vote"}
          </Button>
        )}
      </Stack>
    </Stack>
  );
};
