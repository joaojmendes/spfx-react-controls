import * as React from 'react';

export interface IPollOption {
  /** Unique key for the option. */
  key: string;
  /** Label displayed next to the option. */
  text: string;
  /** Current vote count for this option. */
  votes: number;
  /** Disables this individual option. */
  disabled?: boolean;
}

export interface IPollProps {
  /** The poll question rendered as the control's label. */
  question: string;
  /** Optional supporting text rendered under the question. */
  description?: string;
  /** Optional icon displayed beside the question. Uses PollRegular by default. */
  icon?: React.ReactNode;
  /** The list of options to render. */
  options: IPollOption[];
  /** The key of the option the current user already voted for, if any. */
  selectedKey?: string;
  /** Shows live results even before the user votes. */
  showResultsBeforeVote?: boolean;
  /** Fires when the user casts a vote. Wire this to Graph / SP list / Viva Engage. */
  onVote?: (key: string, option: IPollOption) => Promise<void> | void;
  /** Disables all options and voting. */
  disabled?: boolean;
  /** Additional class name(s) on the root element. */
  className?: string;
  style?: React.CSSProperties;
}
