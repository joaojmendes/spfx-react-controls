import type { Theme } from '@fluentui/react-components';
import type { ICloudDriveInfo } from './ICloudDriveInfo';

export interface ICloudDriveProps {
  /** Drive information to display. */
  driveInfo?: ICloudDriveInfo | null;
  /** When true and driveInfo is absent, renders animated skeleton placeholders. */
  isLoading?: boolean;
  /** Error message shown in place of the component (e.g. after a failed fetch). */
  error?: string;
  /** Called when the user clicks Retry in the error state. */
  onRetry?: () => void;
  /**
   * Called when the user clicks the "Open Drive" button.
   * Falls back to window.open(driveInfo.webUrl) when omitted.
   */
  onOpen?: () => void;
  /** Label for the open-drive action button. Defaults to "Open Drive". */
  openLabel?: string;
  /** Fluent UI theme forwarded to the storage chart for consistent colours. */
  theme?: Theme;
  className?: string;
}
