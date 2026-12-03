import type { CSSProperties, ReactElement } from 'react';
import type { IProgressStrings } from '../../localization/ILibraryStrings';

/** An action in a sequential workflow. */
export interface IProgressAction {
  /** Label displayed for the action. */
  title: string;
  /** Optional detail lines displayed beneath the action status. */
  subActionsTitles?: readonly string[];
  /** Whether this action failed after it started. */
  hasError?: boolean;
  /** Details displayed when the action has failed. */
  errorMessage?: string;
}

/** Props for the controlled sequential progress display. */
export interface IProgressProps {
  /** Title displayed above the progress bar and action list. */
  title?: string;
  /** Actions in execution order. */
  actions: readonly IProgressAction[];
  /** Zero-based index of the current action. Omit before starting and use actions.length when done. */
  currentActionIndex?: number;
  /** Show the overall progress bar. @default true */
  showOverallProgress?: boolean;
  /** Animate the overall bar while work is in progress. @default false */
  showIndeterminateOverallProgress?: boolean;
  /** Hide actions until they start. @default false */
  hideNotStartedActions?: boolean;
  /** Fixed control height. The action list scrolls within the remaining space. */
  height?: CSSProperties['height'];
  /** Advisory text displayed while the workflow is running. */
  longRunningText?: string;
  /** Milliseconds of continuous work before showing the advisory. @default 0 */
  longRunningTextDisplayDelay?: number;
  /** Additional CSS class for the root. */
  className?: string;
  /** Additional CSS class for the header. */
  headerClassName?: string;
  /** Additional CSS class for the action list. */
  actionsContainerClassName?: string;
  /** Additional CSS class applied to every action row. */
  actionClassName?: string;
  /** Inline style overrides for the root. */
  style?: CSSProperties;
  /** Fluent icon or other decorative element for a successful action. */
  successIcon?: ReactElement;
  /** Fluent icon or other decorative element for a failed action. */
  errorIcon?: ReactElement;
  /** Decorative element used in place of the running action's spinner. */
  inProgressIcon?: ReactElement;
  /** Overrides for localized status and accessibility labels. */
  strings?: Partial<IProgressStrings>;
}
