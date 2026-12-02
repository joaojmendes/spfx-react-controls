import { useState, useEffect, useRef, useCallback } from 'react';
import type { IUsePollingReturn } from '../models/IUsePolling';

export type { IUsePollingReturn } from '../models/IUsePolling';

/**
 * Hook for polling data at regular intervals
 * 
 * @param callback - Function to call on each poll
 * @param interval - Polling interval in milliseconds
 * @param immediate - Whether to call immediately on mount
 */
export const usePolling = (
  callback: () => void | Promise<void>,
  interval: number,
  immediate: boolean = true
): IUsePollingReturn => {
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const startPolling = useCallback(() => {
    if (intervalRef.current) {
      return; // Already polling
    }

    setIsPolling(true);

    if (immediate) {
      callbackRef.current();
    }

    intervalRef.current = setInterval(() => {
      callbackRef.current();
    }, interval);
  }, [interval, immediate]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsPolling(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    startPolling,
    stopPolling,
    isPolling,
  };
};
