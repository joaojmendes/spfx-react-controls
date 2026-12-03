import * as React from 'react';
import type { IProgressStrings } from '../../localization/ILibraryStrings';

/**
 * State of a single action rendered by the `Progress` control.
 */
export enum ProgressActionState {
  /** The action has not started yet. */
  notStarted = 'notStarted',
  /** The action is currently running. */
  inProgress = 'inProgress',
  /** The action finished without errors. */
  finished = 'finished',
  /** The action finished with an error. */
  errored = 'errored',
}

/**
 * A single sequential action rendered by the `Progress` control.
 */
export interface IProgressAction {
  /** Action title. */
  title: string;
  /** Optional secondary lines rendered under the title. */
  subActionsTitles?: string[];
  /** Marks the action as failed. Drives the state icon and error message. */
  hasError?: boolean;
  /** Error message rendered under the action when `hasError` is `true`. */
  errorMessage?: string;
}

/**
 * Properties of the `Progress` control.
 *
 * The control only renders the actions, the overall progress, and the action
 * states. The host is responsible for executing the actions in sequence and
 * advancing `currentActionIndex`.
 */
export interface IProgressProps {
  /** Title, or header, of the progress. */
  title?: string;
  /** Shows the overall progress indicator. @default true */
  showOverallProgress?: boolean;
  /** Renders the overall progress indicator as indeterminate. @default false */
  showIndeterminateOverallProgress?: boolean;
  /** Hides actions that have not started yet. @default false */
  hideNotStartedActions?: boolean;
  /** Actions executed in sequence. */
  actions: IProgressAction[];
  /** Zero-based index of the action that is currently executing. When it equals the number of actions, every action is finished. @default 0 */
  currentActionIndex?: number;
  /** Height of the control. The actions area scrolls when the content overflows. */
  height?: string;
  /** Text displayed while the operation takes longer than expected. */
  longRunningText?: string;
  /** Delay in milliseconds before `longRunningText` is displayed. When omitted or `0`, the text is displayed right away. @default 0 */
  longRunningTextDisplayDelay?: number;
  /** Icon shown for finished actions. @default CheckmarkCircleFilled */
  successIcon?: React.ReactNode;
  /** Icon shown for errored actions. @default ErrorCircleFilled */
  errorIcon?: React.ReactNode;
  /** Icon shown for the action in progress. When omitted a Fluent UI `Spinner` is displayed. */
  inProgressIcon?: React.ReactNode;
  /** Overrides for the localized strings used by the control. */
  strings?: Partial<IProgressStrings>;
  /** Additional class name on the root element. */
  className?: string;
  /** Additional class name on the header element. */
  headerClassName?: string;
  /** Additional class name on the actions container element. */
  actionsContainerClassName?: string;
  /** Additional class name on every action element. */
  actionClassName?: string;
  /** Inline styles for the root element. */
  style?: React.CSSProperties;
}

/**
 * Internal props of the `ProgressActionItem` component.
 * @internal
 */
export interface IProgressActionItemProps extends IProgressAction {
  /** Current state of the action. */
  state: ProgressActionState;
  /** Zero-based index of the action in the full action list. */
  index: number;
  /** Total number of actions in the full action list. */
  total: number;
  /** Resolved localization strings. */
  strings: IProgressStrings;
  /** Icon shown for finished actions. */
  successIcon?: React.ReactNode;
  /** Icon shown for errored actions. */
  errorIcon?: React.ReactNode;
  /** Icon shown while the action is in progress. */
  inProgressIcon?: React.ReactNode;
  /** Additional class name on the action element. */
  className?: string;
  /** Inline styles for the action element. */
  style?: React.CSSProperties;
}
