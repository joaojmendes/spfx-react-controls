export const progressBasicCode = `import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  Progress,
  Stack,
  type IProgressAction,
} from '@spteck/spfx-react-controls';

const actions: IProgressAction[] = [
  {
    title: 'Create the site',
    subActionsTitles: ['Validate the URL', 'Create the web'],
  },
  { title: 'Provision the libraries' },
  { title: 'Send the welcome email' },
];

export const ProvisionSite: React.FC = () => {
  const [currentActionIndex, setCurrentActionIndex] = React.useState(0);
  const [running, setRunning] = React.useState(false);

  const start = React.useCallback(async (): Promise<void> => {
    setRunning(true);

    for (let index = 0; index < actions.length; index++) {
      setCurrentActionIndex(index);
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }

    setCurrentActionIndex(actions.length);
    setRunning(false);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <Progress
        title="Provisioning the site"
        actions={actions}
        currentActionIndex={currentActionIndex}
      />
      <Button appearance="primary" onClick={start} disabled={running}>
        {running ? 'Running…' : 'Start provisioning'}
      </Button>
    </Stack>
  );
};`;

export const progressIndeterminateCode = `import { Progress } from '@spteck/spfx-react-controls';

<Progress
  title="Checking the tenant"
  actions={actions}
  currentActionIndex={0}
  showIndeterminateOverallProgress
  hideNotStartedActions
/>;`;

export const progressErrorsCode = `import { Progress, type IProgressAction } from '@spteck/spfx-react-controls';

const actions: IProgressAction[] = [
  { title: 'Read the source list' },
  {
    title: 'Copy the documents',
    hasError: true,
    errorMessage: 'Access denied. Ask the site owner for Contribute permissions.',
  },
  { title: 'Update the target list' },
];

<Progress title="Migration" actions={actions} currentActionIndex={1} />;`;

export const progressLongRunningCode = `import { Progress, Stack } from '@spteck/spfx-react-controls';

<Stack direction="vertical" gap="l">
  <Progress
    title="Importing 4,820 items"
    actions={actions}
    currentActionIndex={1}
    longRunningText="This operation takes longer than expected."
    longRunningTextDisplayDelay={0}
  />
  <Progress
    title="Delayed long running text"
    actions={actions}
    currentActionIndex={0}
    longRunningText="Still working… hang tight."
    longRunningTextDisplayDelay={3000}
  />
</Stack>`;

export const progressHeightCode = `import { Progress } from '@spteck/spfx-react-controls';

<div style={{ height: 320 }}>
  <Progress
    title="Bulk upload"
    actions={manyActions}
    currentActionIndex={2}
    height="100%"
  />
</div>;`;
