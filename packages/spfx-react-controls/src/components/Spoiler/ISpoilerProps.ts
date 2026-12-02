import React from 'react';

export interface ISpoilerProps {
  /** Content that can be collapsed / expanded */
  children: React.ReactNode;
  /** Maximum visible height in px when collapsed @default 100 */
  maxHeight?: number;
  /** Label shown on the toggle button when content is collapsed */
  showLabel: React.ReactNode;
  /** Label shown on the toggle button when content is expanded */
  hideLabel: React.ReactNode;
  /** Initial expanded state (uncontrolled) @default false */
  defaultExpanded?: boolean;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Called when expanded state changes */
  onExpandedChange?: (expanded: boolean) => void;
  /** Collapse/expand transition duration in ms @default 200 */
  transitionDuration?: number;
  /** Accessible label for the toggle when collapsed */
  showAriaLabel?: string;
  /** Accessible label for the toggle when expanded */
  hideAriaLabel?: string;
  /** Ref forwarded to the toggle link */
  controlRef?: React.Ref<HTMLAnchorElement & HTMLButtonElement>;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
