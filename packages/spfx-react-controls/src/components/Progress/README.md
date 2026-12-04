# Progress

Shows the progress of multiple sequentially executed actions. It renders the overall
progress indicator, the action in progress with a spinner, finished actions with a success
icon, errored actions with a message, and the actions that have not started yet.

The control does not execute the actions. The host runs them in sequence and advances
`currentActionIndex`.

## Features

- Overall progress bar with percentage and an optional indeterminate animation.
- Per-action states: not started, in progress, finished, and errored.
- Optional secondary sub-action labels and an error message per action.
- Option to hide actions that have not started yet.
- Long running text shown after a configurable delay.
- Custom icons for the success, error, and in-progress states. A Fluent UI `Spinner` is
  used by default while an action is running.
- Optional fixed height with a scrollable actions area.
- Light and dark theme aware through Fluent UI CSS tokens.
- Localized strings, with a `strings` prop for overrides.

## Usage

```tsx
import * as React from 'react';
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
        longRunningText="This operation takes longer than expected."
        longRunningTextDisplayDelay={7000}
      />
      <Button appearance="primary" onClick={start} disabled={running}>
        {running ? 'Running…' : 'Start provisioning'}
      </Button>
    </Stack>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/progress`.

Actions before `currentActionIndex` are finished, the action at `currentActionIndex` is in
progress, and later actions are not started. When `currentActionIndex` is equal to or greater
than the number of actions, every action is finished and the overall progress reaches 100%.

### Errored actions

Set `hasError` on an action to render it as errored. `errorMessage` is displayed under the
action title.

```tsx
const actions: IProgressAction[] = [
  { title: 'Read the source list' },
  {
    title: 'Copy the documents',
    hasError: true,
    errorMessage: 'Access denied. Ask the site owner for Contribute permissions.',
  },
  { title: 'Update the target list' },
];

<Progress title="Migration" actions={actions} currentActionIndex={1} />;
```

### Indeterminate progress and hidden pending actions

```tsx
<Progress
  title="Checking the tenant"
  actions={actions}
  currentActionIndex={0}
  showIndeterminateOverallProgress
  hideNotStartedActions
/>;
```

### Custom icons and fixed height

```tsx
import { Spinner } from '@fluentui/react-components';
import { Checkmark12Regular, DismissCircle12Regular } from '@fluentui/react-icons';

<div style={{ height: 360 }}>
  <Progress
    title="Import"
    actions={actions}
    currentActionIndex={1}
    height="100%"
    successIcon={<Checkmark12Regular />}
    errorIcon={<DismissCircle12Regular />}
    inProgressIcon={<Spinner size="tiny" />}
  />
</div>;
```

When `height` is set, the actions area scrolls instead of the header.

## Props

### `Progress`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `IProgressAction[]` | — | **Required.** Actions executed in sequence. |
| `title` | `string` | — | Title, or header, of the progress. |
| `showOverallProgress` | `boolean` | `true` | Shows the overall progress indicator. |
| `showIndeterminateOverallProgress` | `boolean` | `false` | Renders the overall progress indicator as indeterminate. |
| `hideNotStartedActions` | `boolean` | `false` | Hides actions that have not started yet. |
| `currentActionIndex` | `number` | `0` | Zero-based index of the action that is currently executing. When it equals the number of actions, every action is finished. |
| `height` | `string` | — | Height of the control. The actions area scrolls when the content overflows. |
| `longRunningText` | `string` | — | Text displayed while the operation takes longer than expected. |
| `longRunningTextDisplayDelay` | `number` | `0` | Delay in milliseconds before `longRunningText` is displayed. When omitted or `0`, the text is displayed right away. |
| `successIcon` | `React.ReactNode` | `CheckmarkCircleFilled` | Icon shown for finished actions. |
| `errorIcon` | `React.ReactNode` | `ErrorCircleFilled` | Icon shown for errored actions. |
| `inProgressIcon` | `React.ReactNode` | `Spinner` | Icon shown for the action in progress. |
| `strings` | `Partial<IProgressStrings>` | — | Overrides for the localized strings used by the control. |
| `className` | `string` | — | Additional class name on the root element. |
| `headerClassName` | `string` | — | Additional class name on the header element. |
| `actionsContainerClassName` | `string` | — | Additional class name on the actions container element. |
| `actionClassName` | `string` | — | Additional class name on every action element. |
| `style` | `React.CSSProperties` | — | Inline styles for the root element. |

## Types

### `IProgressAction`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Action title. |
| `subActionsTitles` | `string[]` | — | Optional secondary lines rendered under the title. |
| `hasError` | `boolean` | — | Marks the action as failed. Drives the state icon and error message. |
| `errorMessage` | `string` | — | Error message rendered under the action when `hasError` is `true`. |

### `ProgressActionState`

| Member | Value | Description |
| --- | --- | --- |
| `notStarted` | `'notStarted'` | The action has not started yet. |
| `inProgress` | `'inProgress'` | The action is currently running. |
| `finished` | `'finished'` | The action finished without errors. |
| `errored` | `'errored'` | The action finished with an error. |

## Accessibility

- The root is a `group` labelled with the `title`, or with the localized actions label.
- The overall indicator is a native `role="progressbar"` with `aria-valuemin`,
  `aria-valuemax`, `aria-valuenow`, and `aria-valuetext`.
- The actions container is a `list`; every action is a `listitem` labelled with its position,
  total number of actions, and title, followed by its state. The action in progress also has
  `aria-current="step"`.
- The state icons are decorative and hidden from assistive technologies; the state is part
  of the action label.

## Requirements

- Render inside `SPFxControlsProvider` to receive the SharePoint theme and localized strings.
  The control also works without the provider, falling back to English strings and the
  active Fluent UI theme.
- Fluent UI 9 (`@fluentui/react-components` and `@fluentui/react-icons`) is a peer dependency.

## Differences from the PnP `Progress` control

- `showOverallProgress` defaults to `true`, `hideNotStartedActions` to `false`, and
  `currentActionIndex` to `0`; none of them is required.
- `successIconName`, `errorIconName`, and `inProgressIconName` are replaced by the
  `successIcon`, `errorIcon`, and `inProgressIcon` React nodes, because Fluent UI 9 renders
  icons as components instead of icon-font names.
- The overall indicator is the Fluent UI 9 `ProgressBar` and the layout uses the library
  `Stack` and `TypographyControl` controls.
