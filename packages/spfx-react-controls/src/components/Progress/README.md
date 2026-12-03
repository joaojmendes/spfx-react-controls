# Progress

`Progress` displays a sequence of actions using a Fluent UI 9 progress bar and
the library's stack, typography, and spinner controls. The caller runs the work
and updates the active index and any action errors.

- Use determinate progress to show the share of actions processed, or enable
  indeterminate progress during active work.
- Each row shows whether it is queued, active, complete, or failed. Rows can
  also show sub-actions and error details.
- Show an advisory after a configurable delay across consecutive actions. The
  advisory clears when the workflow stops, finishes, or the current action fails.
- When a fixed height is supplied, the action list can be scrolled with the
  keyboard. Assistive technology can also follow the current action and outcome
  through a polite live region.

## Usage

```tsx
import type { ReactElement } from "react";
import {
  Progress,
  type IProgressAction,
} from "@spteck/spfx-react-controls/progress";

const actions: readonly IProgressAction[] = [
  {
    title: "Validate files",
    subActionsTitles: ["Check file names", "Verify file sizes"],
  },
  { title: "Upload documents" },
  { title: "Publish to the document library" },
];

export function ImportStatus({
  currentActionIndex,
}: {
  currentActionIndex?: number;
}): ReactElement {
  return (
    <Progress
      title="Import documents"
      actions={actions}
      currentActionIndex={currentActionIndex}
      longRunningText="This import is taking longer than expected."
      longRunningTextDisplayDelay={2400}
    />
  );
}
```

Omit `currentActionIndex` before starting or to reset the control. Set it to
`0` when the first action starts, advance it after each processed action, and
pass `actions.length` when the workflow finishes. To report a failure, update
that action with `hasError: true` and an optional `errorMessage`. Leave the index
on the failed action to show a stopped workflow. If the workflow continues,
advance the index and keep the error on the action that failed.

The determinate bar counts every action before the current index as processed,
including failed actions that the caller advanced past. The rows retain their
individual outcomes. An empty action list omits the bar.

## Props

| Prop                                                                           | Type                            | Default          | Description                                                                                                                       |
| ------------------------------------------------------------------------------ | ------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `actions`                                                                      | `readonly IProgressAction[]`    | Required         | Actions in execution order. Each has a `title` and optional `subActionsTitles`, `hasError`, and `errorMessage`.                   |
| `currentActionIndex`                                                           | `number`                        | —                | Zero-based current action. Negative or non-integer values leave the workflow idle. Higher indices are capped at `actions.length`. |
| `title`                                                                        | `string`                        | —                | Header and accessible name for the overall bar.                                                                                   |
| `showOverallProgress`                                                          | `boolean`                       | `true`           | Display the overall bar and determinate percentage.                                                                               |
| `showIndeterminateOverallProgress`                                             | `boolean`                       | `false`          | Animate the bar while an action is active.                                                                                        |
| `hideNotStartedActions`                                                        | `boolean`                       | `false`          | Show only actions the workflow has reached.                                                                                       |
| `height`                                                                       | `React.CSSProperties['height']` | —                | Height of the control, with a scrollable action list below the header.                                                            |
| `longRunningText`                                                              | `string`                        | —                | Advisory displayed while the workflow is running.                                                                                 |
| `longRunningTextDisplayDelay`                                                  | `number`                        | `0`              | Milliseconds of continuous work before the advisory appears.                                                                      |
| `className`, `headerClassName`, `actionsContainerClassName`, `actionClassName` | `string`                        | —                | Classes for the root, header, action list, and individual rows.                                                                   |
| `style`                                                                        | `React.CSSProperties`           | —                | Root style overrides.                                                                                                             |
| `successIcon`, `errorIcon`, `inProgressIcon`                                   | `React.ReactElement`            | Built-in visuals | Decorative overrides for completed, failed, and running actions.                                                                  |
| `strings`                                                                      | `Partial<IProgressStrings>`     | Locale defaults  | Override status text and accessible labels.                                                                                       |

## Requirements

Render within a Fluent UI 9 `FluentProvider` or the library's
`SPFxControlsProvider`. The control requires no SharePoint permissions, SPFx
context, or external services. Built-in labels are available in English and
Portuguese. Other locales can supply overrides through the `progress`
namespace of `LocalizationProvider` or the `strings` prop.
