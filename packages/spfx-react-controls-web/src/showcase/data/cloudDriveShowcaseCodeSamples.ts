export const cloudDriveBasicCode = `
import React, { useState, useEffect } from 'react';
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

export const CloudDriveDemo: React.FC = () => {
  const [driveInfo, setDriveInfo] = useState<ICloudDriveInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    // Replace with your actual API call (Graph, Google Drive API, etc.):
    // graphClient.api('/me/drive').get()
    fetchDriveInfo()
      .then(setDriveInfo)
      .catch(() => setError('Failed to load drive information.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <CloudDrive
      driveInfo={driveInfo}
      isLoading={isLoading}
      error={error}
      onRetry={() => window.location.reload()}
    />
  );
};
`.trim();

export const cloudDriveLoadingCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';

// Show skeleton while fetching data
<CloudDrive isLoading />
`.trim();

export const cloudDriveErrorCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';

<CloudDrive
  error="Failed to load drive information. Please check your permissions."
  onRetry={() => refetch()}
/>
`.trim();

export const cloudDriveEmptyCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';

// No data, no loading, no error — renders built-in empty state
<CloudDrive />
`.trim();

export const cloudDriveWarningCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

// Storage bar turns yellow when usage exceeds 70%
const driveInfo: ICloudDriveInfo = {
  id: 'drive-1',
  name: 'My Drive',
  driveType: 'personal',
  provider: 'onedrive',
  quota: {
    deleted: 1073741824,
    remaining: 26843545600,
    state: 'normal',
    total: 107374182400,
    used: 80530636800, // ~75% — yellow warning
  },
  webUrl: 'https://contoso-my.sharepoint.com/...',
};

<CloudDrive driveInfo={driveInfo} />
`.trim();

export const cloudDriveCriticalCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

// Storage bar turns red when usage exceeds 90%
const driveInfo: ICloudDriveInfo = {
  id: 'drive-2',
  name: 'My Drive',
  driveType: 'personal',
  provider: 'onedrive',
  quota: {
    deleted: 536870912,
    remaining: 3221225472,
    state: 'critical',
    total: 107374182400,
    used: 104152956928, // ~97% — red critical
  },
  webUrl: 'https://contoso-my.sharepoint.com/...',
};

<CloudDrive driveInfo={driveInfo} />
`.trim();

export const cloudDriveCustomOpenCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

// Override default window.open behaviour and customise the button label
<CloudDrive
  driveInfo={driveInfo}
  openLabel="Launch Drive"
  onOpen={() => navigateTo('/my-drive')}
/>
`.trim();

export const cloudDriveGoogleCode = `
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

// Works with any provider — just set provider field accordingly
const googleDriveInfo: ICloudDriveInfo = {
  id: 'gd!stu901vwx234',
  name: 'My Drive',
  driveType: 'personal',
  provider: 'googledrive',
  owner: {
    user: {
      displayName: 'Taylor Green',
      email: 'taylor.green@gmail.com',
    },
  },
  quota: {
    deleted: 0,
    remaining: 8589934592,
    state: 'normal',
    total: 16106127360,
    used: 7516192768,
  },
  webUrl: 'https://drive.google.com',
};

<CloudDrive driveInfo={googleDriveInfo} openLabel="Open Google Drive" />
`.trim();
