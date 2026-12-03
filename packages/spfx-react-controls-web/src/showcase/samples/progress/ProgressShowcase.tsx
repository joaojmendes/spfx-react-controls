import { useEffect, useState, type ReactElement } from 'react';
import { Button } from '@fluentui/react-components';
import { Progress, StackV2 as Stack, type IProgressAction } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { progressProps } from '../../data/componentProps';

const ACTIONS: readonly IProgressAction[] = [
  { title: 'Validate files', subActionsTitles: ['Check file names', 'Verify file sizes'] },
  { title: 'Upload documents' },
  { title: 'Publish to the document library' },
];

const UPLOAD_INDEX = 1;
const ACTION_DURATION_MS = 1400;
const ADVISORY_DELAY_MS = 2400;
const ADVISORY = 'This import is taking longer than expected.';
const UPLOAD_ERROR = 'The document library is temporarily unavailable. Try again in a moment.';

const IMPORT_CODE = `import { Progress } from '@spteck/spfx-react-controls/progress';

const actions = [
  { title: 'Validate files', subActionsTitles: ['Check file names', 'Verify file sizes'] },
  { title: 'Upload documents' },
  { title: 'Publish to the document library' },
];

// Update currentActionIndex as each action starts and pass actions.length when done.
<Progress
  title="Import documents"
  actions={actions}
  currentActionIndex={1}
  longRunningText="This import is taking longer than expected."
  longRunningTextDisplayDelay={2400}
/>`;

const INDETERMINATE_CODE = `import { Progress } from '@spteck/spfx-react-controls/progress';

<Progress
  title="Prepare the workspace"
  actions={[
    { title: 'Create library' },
    { title: 'Apply permissions' },
    { title: 'Verify access' },
  ]}
  currentActionIndex={1}
  showIndeterminateOverallProgress
  hideNotStartedActions
/>`;

interface IImportRun {
  index: number;
  simulateFailure: boolean;
  failed?: boolean;
}

function ImportProgressDemo(): ReactElement {
  const [run, setRun] = useState<IImportRun>();
  const isRunning = !!run && run.index < ACTIONS.length && !run.failed;

  useEffect(() => {
    if (!run || !isRunning) return;

    const timer = setTimeout(() => {
      if (run.simulateFailure && run.index === UPLOAD_INDEX) {
        setRun({ ...run, failed: true });
      } else {
        setRun({ ...run, index: run.index + 1 });
      }
    }, ACTION_DURATION_MS);

    return () => clearTimeout(timer);
  }, [run, isRunning]);

  const actions = run?.failed
    ? ACTIONS.map((action, index) => index === UPLOAD_INDEX
      ? { ...action, hasError: true, errorMessage: UPLOAD_ERROR }
      : action)
    : ACTIONS;

  return (
    <Stack gap="l">
      <Progress
        title="Import documents"
        actions={actions}
        currentActionIndex={run?.index}
        longRunningText={ADVISORY}
        longRunningTextDisplayDelay={ADVISORY_DELAY_MS}
      />
      <Stack direction="horizontal" gap="s" alignItems="center" wrap>
        <Button appearance="primary" disabledFocusable={isRunning} onClick={() => setRun({ index: 0, simulateFailure: false })}>
          Run import
        </Button>
        <Button disabledFocusable={isRunning} onClick={() => setRun({ index: 0, simulateFailure: true })}>
          Simulate failure
        </Button>
        <Button appearance="subtle" disabledFocusable={!run} onClick={() => setRun(undefined)}>
          Reset
        </Button>
      </Stack>
    </Stack>
  );
}

export function ProgressShowcase(): ReactElement {
  return (
    <Stack gap="l">
      <PageHeader title="Progress" description="Show the status of actions in a sequential workflow." />
      <ShowcaseSection
        title="Document import"
        description="Run the import to see completed actions, a delayed notice, and the final result."
        code={IMPORT_CODE}
        properties={progressProps}
      >
        <ImportProgressDemo />
      </ShowcaseSection>
      <ShowcaseSection
        title="Indeterminate progress"
        description="Use an animated bar when the remaining work is unknown. Show only actions that have started."
        code={INDETERMINATE_CODE}
      >
        <Progress
          title="Prepare the workspace"
          actions={[
            { title: 'Create library' },
            { title: 'Apply permissions' },
            { title: 'Verify access' },
          ]}
          currentActionIndex={1}
          showIndeterminateOverallProgress
          hideNotStartedActions
        />
      </ShowcaseSection>
    </Stack>
  );
}
