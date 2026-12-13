/**
 * Common drive information shared by all cloud storage providers
 * (e.g. Microsoft OneDrive, Google Drive, Dropbox, Box, etc.).
 */
export interface ICloudDriveInfo {
  /** Unique drive identifier from the provider's API. */
  id: string;
  /** Human-readable name of the drive. */
  name: string;
  /**
   * Drive type as returned by the provider (e.g. 'personal', 'business',
   * 'documentLibrary', 'shared').
   */
  driveType: string;
  /**
   * Optional slug identifying the cloud provider.
   * Examples: 'onedrive', 'googledrive', 'dropbox', 'box', 'icloud'.
   */
  provider?: string;
  /** Owner information. */
  owner?: {
    user?: {
      displayName: string;
      email: string;
    };
  };
  /** Storage quota data (may be absent for document libraries or shared drives). */
  quota?: {
    /** Bytes currently in the recycle bin / trash. */
    deleted: number;
    /** Bytes available for new files. */
    remaining: number;
    /**
     * Provider-specific quota state string.
     * Common values: 'normal', 'nearing', 'critical', 'exceeded'.
     */
    state: string;
    /** Total capacity in bytes. */
    total: number;
    /** Bytes currently occupied by files. */
    used: number;
  };
  /** URL to open the drive in the provider's web interface. */
  webUrl?: string;
  /** ISO 8601 creation timestamp. */
  createdDateTime?: string;
  /** ISO 8601 last-modified timestamp. */
  lastModifiedDateTime?: string;
}
