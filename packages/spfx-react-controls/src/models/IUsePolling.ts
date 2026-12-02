export interface IUsePollingReturn {
  /** Start (or restart) the polling interval. */
  startPolling: () => void;
  /** Stop the polling interval and cancel any pending tick. */
  stopPolling: () => void;
  /** `true` while polling is active. */
  isPolling: boolean;
}
