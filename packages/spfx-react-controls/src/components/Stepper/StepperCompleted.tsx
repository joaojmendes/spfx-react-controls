import React from 'react';

/**
 * Marker component — its `children` are rendered by `Stepper`
 * when the active step index >= total steps.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const StepperCompleted: React.FC<{ children?: React.ReactNode }> = (_props) => null;

StepperCompleted.displayName = 'StepperCompleted';
