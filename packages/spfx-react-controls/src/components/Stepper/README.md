# Stepper

A step indicator for multi-step flows such as wizards and onboarding forms. It renders
numbered or icon steps connected by separators, shows the content of the active step, and
optionally shows a completion view after the last step.

## Features

- Compound API: `Stepper`, `Stepper.Step`, and `Stepper.Completed`.
- Completed, in-progress, and inactive step states, driven by the `active` index.
- Horizontal or vertical layout, with the icon on the left or right of the step text.
- Clickable steps with keyboard support (`Enter` or `Space`), optionally limited to the
  current and previous steps.
- Custom icons per step or for all steps, per-step colors, and a loading spinner.

## Usage

```tsx
import * as React from 'react';
import { Body1, Button } from '@fluentui/react-components';
import { Stack, Stepper } from '@spteck/spfx-react-controls';

export const SiteRequestWizard: React.FC = () => {
  const [active, setActive] = React.useState(0);

  return (
    <Stack direction="vertical" gap="m">
      <Stepper active={active} onStepClick={setActive} allowNextStepsSelect={false}>
        <Stepper.Step label="Details" description="Name and purpose">
          <Body1>Enter the site name and describe its purpose.</Body1>
        </Stepper.Step>
        <Stepper.Step label="Owners" description="Choose owners">
          <Body1>Add at least two owners from contoso.com.</Body1>
        </Stepper.Step>
        <Stepper.Step label="Review" description="Submit request">
          <Body1>Review the request and submit it for approval.</Body1>
        </Stepper.Step>
        <Stepper.Completed>
          <Body1>Your site request was submitted.</Body1>
        </Stepper.Completed>
      </Stepper>
      <Stack direction="horizontal" gap="s">
        <Button disabled={active === 0} onClick={() => setActive((s) => s - 1)}>
          Back
        </Button>
        <Button appearance="primary" disabled={active > 2} onClick={() => setActive((s) => s + 1)}>
          {active === 2 ? 'Submit' : 'Next'}
        </Button>
      </Stack>
    </Stack>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/stepper`.

Steps before `active` are completed, the step at `active` is in progress, and later steps
are inactive. When `active` is greater than or equal to the number of steps, the
`Stepper.Completed` content is shown. Steps are only clickable when `onStepClick` is set.

### Vertical with icons

```tsx
import { Mail12Regular, Person12Regular, Settings16Regular } from '@fluentui/react-icons';

<Stepper active={1} orientation="vertical" iconSize={28}>
  <Stepper.Step label="Account" icon={<Person12Regular />} />
  <Stepper.Step label="Verify email" icon={<Mail12Regular />} loading />
  <Stepper.Step label="Settings" icon={<Settings16Regular />} />
</Stepper>;
```

## Props

### `Stepper`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** `Stepper.Step` elements and an optional `Stepper.Completed`. |
| `active` | `number` | — | **Required.** Zero-based index of the active step. |
| `onStepClick` | `(stepIndex: number) => void` | — | Called with the zero-based index of a clicked step. |
| `color` | `string` | Fluent UI brand color | CSS color of active and completed steps. |
| `iconSize` | `number` | `34` | Step icon diameter in pixels. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction. |
| `iconPosition` | `'left' \| 'right'` | `'left'` | Icon position relative to the step text. |
| `allowNextStepsSelect` | `boolean` | `true` | Allows clicking steps after the active step. |
| `completedIcon` | `React.ReactNode` | Checkmark | Icon of completed steps. |
| `progressIcon` | `React.ReactNode` | — | Icon of the in-progress step. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |

### `Stepper.Step`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `React.ReactNode` | — | Step label. |
| `description` | `React.ReactNode` | — | Text below the label. |
| `icon` | `React.ReactNode` | Step number | Icon of the step when it is inactive or in progress. |
| `completedIcon` | `React.ReactNode` | — | Icon when completed. Overrides the `Stepper` value. |
| `progressIcon` | `React.ReactNode` | — | Icon when in progress. Overrides the `Stepper` value. |
| `color` | `string` | — | Color of this step. Overrides the `Stepper` value. |
| `withIcon` | `boolean` | `true` | Shows the step icon. |
| `allowStepSelect` | `boolean` | `true` | Set to `false` to make this step not clickable. |
| `loading` | `boolean` | `false` | Shows a spinner instead of the icon. |
| `children` | `React.ReactNode` | — | Content shown below the steps while this step is active. |
| `className` | `string` | — | Class name on the step element. |
| `style` | `React.CSSProperties` | — | Inline style on the step element. |

### `Stepper.Completed`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Content shown when `active` is past the last step. |
