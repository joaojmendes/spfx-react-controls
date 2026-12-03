import React from 'react';
import { Button, Spinner } from '@fluentui/react-components';
import {
  ArrowClockwise24Regular,
  CheckmarkCircleFilled,
  ErrorCircleFilled,
  Play24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  Progress,
  Stack,
  type IProgressAction,
} from '@spteck/spfx-react-controls';
import { progressProps } from '../../data/componentProps';
import {
  progressBasicCode,
  progressErrorsCode,
  progressHeightCode,
  progressIndeterminateCode,
  progressLongRunningCode,
} from '../../data/progressShowcaseCodeSamples';

const basicActions: IProgressAction[] = [
  {
    title: 'Create the site',
    subActionsTitles: ['Validate the URL', 'Create the web'],
  },
  { title: 'Provision the libraries' },
  { title: 'Send the welcome email' },
];

const errorActions: IProgressAction[] = [
  { title: 'Read the source list' },
  {
    title: 'Copy the documents',
    hasError: true,
    errorMessage:
      'Access denied. Ask the site owner for Contribute permissions.',
  },
  { title: 'Update the target list' },
];

const manyActions: IProgressAction[] = Array.from(
  { length: 12 },
  (_, index) => ({
    title: `Upload batch ${index + 1}`,
    ...(index === 2 ? { subActionsTitles: ['Documents', 'Images'] } : {}),
  }),
);

export const ProgressShowcase: React.FC = () => {
  const [currentActionIndex, setCurrentActionIndex] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const timerRef = React.useRef<number | undefined>(undefined);

  const run = React.useCallback((): void => {
    if (running) return;

    setRunning(true);
    setCurrentActionIndex(0);

    const tick = (index: number): void => {
      if (index >= basicActions.length) {
        setCurrentActionIndex(basicActions.length);
        setRunning(false);
        return;
      }

      setCurrentActionIndex(index);
      timerRef.current = window.setTimeout(() => tick(index + 1), 1200);
    };

    tick(0);
  }, [running]);

  const reset = React.useCallback((): void => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setRunning(false);
    setCurrentActionIndex(0);
  }, []);

  React.useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Progress"
        description="Show the progress of multiple sequentially executed actions, with an overall indicator, per-action states, error messages, and long-running feedback."
      />

      <ShowcaseSection
        title="Sequential actions"
        description="The control renders the states; the host executes the actions in sequence and advances currentActionIndex."
        properties={progressProps}
        code={progressBasicCode}
      >
        <Stack direction="vertical" gap="l">
          <Progress
            title="Provisioning the site"
            actions={basicActions}
            currentActionIndex={currentActionIndex}
          />
          <Stack direction="horizontal" gap="s" wrap>
            <Button
              appearance="primary"
              icon={<Play24Regular />}
              onClick={run}
              disabled={running}
            >
              {running ? 'Running…' : 'Run actions'}
            </Button>
            <Button
              icon={<ArrowClockwise24Regular />}
              onClick={reset}
              disabled={!running && currentActionIndex === 0}
            >
              Reset
            </Button>
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Indeterminate and hidden pending actions"
        description="Use showIndeterminateOverallProgress when the total work is unknown, and hideNotStartedActions to only show started actions."
        properties={progressProps}
        code={progressIndeterminateCode}
      >
        <Progress
          title="Checking the tenant"
          actions={basicActions}
          currentActionIndex={0}
          showIndeterminateOverallProgress
          hideNotStartedActions
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Errored actions"
        description="Set hasError and errorMessage on an action to render it as failed with the error details."
        properties={progressProps}
        code={progressErrorsCode}
      >
        <Progress
          title="Migration"
          actions={errorActions}
          currentActionIndex={1}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Long running text"
        description="longRunningText is shown immediately when longRunningTextDisplayDelay is 0, or after the configured delay."
        properties={progressProps}
        code={progressLongRunningCode}
      >
        <Stack direction="vertical" gap="xl">
          <Progress
            title="Importing 4,820 items"
            actions={basicActions}
            currentActionIndex={1}
            longRunningText="This operation takes longer than expected."
          />
          <Progress
            title="Delayed long running text"
            actions={basicActions}
            currentActionIndex={0}
            longRunningText="Still working… hang tight."
            longRunningTextDisplayDelay={3000}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Fixed height and custom icons"
        description="Set height to make the actions area scroll while the header stays visible. Icons can be replaced with any React node."
        properties={progressProps}
        code={progressHeightCode}
      >
        <Progress
          title="Bulk upload"
          actions={manyActions}
          currentActionIndex={2}
          height="240px"
          successIcon={<CheckmarkCircleFilled />}
          errorIcon={<ErrorCircleFilled />}
          inProgressIcon={<Spinner size="tiny" />}
        />
      </ShowcaseSection>
    </Stack>
  );
};
