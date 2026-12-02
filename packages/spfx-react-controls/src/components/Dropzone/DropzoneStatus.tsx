import * as React from 'react';
import { IDropzoneContextValue, useDropzoneContext } from './DropzoneContext';
import type { IDropzoneStatusProps } from './IDropzoneProps';

/**
 * Factory to create a conditional-render sub-component for a given Dropzone state.
 * The component renders its children only when the specified state is active.
 */
function createDropzoneStatus(status: keyof IDropzoneContextValue): React.FC<IDropzoneStatusProps> {
  const Component: React.FC<IDropzoneStatusProps> = ({ children }) => {
    const ctx = useDropzoneContext();
    if (ctx[status]) {
      return <>{children}</>;
    }
    return null;
  };

  Component.displayName = `Dropzone${status.charAt(0).toUpperCase() + status.slice(1)}`;
  return Component;
}

/** Renders children only when files being dragged are accepted */
export const DropzoneAccept = createDropzoneStatus('accept');

/** Renders children only when files being dragged are rejected */
export const DropzoneReject = createDropzoneStatus('reject');

/** Renders children only when no files are being dragged (idle state) */
export const DropzoneIdle = createDropzoneStatus('idle');
