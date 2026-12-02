import { createContext, useContext } from 'react';

export interface IDropzoneContextValue {
  /** Whether the drag contains accepted file types */
  accept: boolean;
  /** Whether the drag contains rejected file types */
  reject: boolean;
  /** Whether the dropzone is in its idle state (no active drag) */
  idle: boolean;
}

const DropzoneContext = createContext<IDropzoneContextValue | null>(null);

/**
 * Provider for Dropzone drag state.
 * Used internally by the Dropzone component to share state with
 * DropzoneAccept, DropzoneReject, and DropzoneIdle sub-components.
 */
export const DropzoneProvider = DropzoneContext.Provider;

/**
 * Hook to access the current Dropzone drag state.
 * Must be used within a Dropzone component.
 */
export const useDropzoneContext = (): IDropzoneContextValue => {
  const ctx = useContext(DropzoneContext);
  if (!ctx) {
    throw new Error('useDropzoneContext must be used within a <Dropzone> component');
  }
  return ctx;
};
