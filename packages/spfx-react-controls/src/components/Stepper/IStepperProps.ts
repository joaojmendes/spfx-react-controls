import React from 'react';

export interface IStepperProps {
  /** Stepper.Step components */
  children: React.ReactNode;
  /** Index of the active step */
  active: number;
  /** Called when a clickable step is clicked (0-based index) */
  onStepClick?: (stepIndex: number) => void;
  /** CSS color for active and completed steps — defaults to Fluent brand */
  color?: string;
  /** Diameter of the step icon in px @default 34 */
  iconSize?: number;
  /** Orientation of the stepper @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Icon position relative to the step body @default 'left' */
  iconPosition?: 'left' | 'right';
  /** Allow clicking steps ahead of the current step @default true */
  allowNextStepsSelect?: boolean;
  /** Global completed icon for all steps */
  completedIcon?: React.ReactNode;
  /** Global progress icon for all steps */
  progressIcon?: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}

export interface IStepperStepProps {
  /** Step label */
  label?: React.ReactNode;
  /** Step description shown below the label */
  description?: React.ReactNode;
  /** Custom icon for the step (defaults to step number) */
  icon?: React.ReactNode;
  /** Icon displayed when step is completed */
  completedIcon?: React.ReactNode;
  /** Icon displayed when step is in progress */
  progressIcon?: React.ReactNode;
  /** Per-step color override */
  color?: string;
  /** Whether to show the step icon @default true */
  withIcon?: boolean;
  /** Allow clicking this step @default true */
  allowStepSelect?: boolean;
  /** Indicates loading state */
  loading?: boolean;
  /** Content rendered when this step is active */
  children?: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
