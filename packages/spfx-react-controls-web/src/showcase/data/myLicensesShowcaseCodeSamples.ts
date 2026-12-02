export const myLicensesBasicCode = `
import React, { useState, useEffect } from 'react';
import { MyLicenses } from '@spteck/spfx-react-controls';
import type { ILicense } from '@spteck/spfx-react-controls';

export const LicensesDemo: React.FC = () => {
  const [licenses, setLicenses] = useState<ILicense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    // Replace with your own data-fetching logic
    fetchLicenses()
      .then(setLicenses)
      .catch(() => setError('Failed to load licenses.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <MyLicenses
      licenses={licenses}
      isLoading={isLoading}
      error={error}
      onRetry={() => window.location.reload()}
    />
  );
};
`.trim();

export const myLicensesLoadingCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';

// Show skeleton while data is being fetched
<MyLicenses isLoading />
`.trim();

export const myLicensesErrorCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';

<MyLicenses
  error="Failed to load licenses. Please check your permissions."
  onRetry={() => refetch()}
/>
`.trim();

export const myLicensesEmptyCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';

// No licenses, no loading, no error — renders built-in empty state
<MyLicenses licenses={[]} />
`.trim();

export const myLicensesCustomIconCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';
import type { ILicense } from '@spteck/spfx-react-controls';

// Supply iconUrl directly on each license item
const licenses: ILicense[] = [
  {
    id: '1',
    name: 'Microsoft 365 E3',
    description: 'Enterprise productivity suite',
    category: 'Microsoft 365',
    status: 'Active',
    iconUrl: 'https://res-1.cdn.office.net/files/fabric/assets/brand-icons/product/png/office_48x1.png',
    seats: 250,
    seatsUsed: 212,
  },
  {
    id: '2',
    name: 'Adobe Creative Cloud',
    description: 'All Creative Cloud apps',
    category: 'Adobe',
    status: 'Active',
    // No iconUrl — icon column is hidden automatically
    seats: 30,
    seatsUsed: 28,
  },
];

<MyLicenses licenses={licenses} />
`.trim();

export const myLicensesGraphCode = `
import React, { useState, useEffect } from 'react';
import { MyLicenses } from '@spteck/spfx-react-controls';
import type { ILicense } from '@spteck/spfx-react-controls';

// Map Microsoft Graph /me/licenseDetails to the generic ILicense shape
function mapM365Licenses(graphResponse: any[]): ILicense[] {
  const CDN = 'https://res-1.cdn.office.net/files/fabric/assets/brand-icons/product/png';
  return graphResponse.map((item) => ({
    id: item.id,
    name: item.skuPartNumber,
    description: item.skuPartNumber,
    category: 'Microsoft 365',
    status: item.servicePlans.every((sp: any) => sp.provisioningStatus === 'Success')
      ? 'Active'
      : 'Pending',
    iconUrl: \`\${CDN}/office_48x1.png\`,
  }));
}

export const M365LicensesDemo: React.FC = () => {
  const [licenses, setLicenses] = useState<ILicense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    graphClient
      .api('/me/licenseDetails')
      .get()
      .then((res) => setLicenses(mapM365Licenses(res.value)))
      .catch(() => setError('Unable to retrieve license details.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <MyLicenses
      licenses={licenses}
      isLoading={isLoading}
      error={error}
      onRetry={() => window.location.reload()}
    />
  );
};
`.trim();

export const myLicensesRowClickCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';
import type { ILicense } from '@spteck/spfx-react-controls';

<MyLicenses
  licenses={licenses}
  onRowClick={(license: ILicense) => {
    void('Selected:', license.name);
  }}
/>
`.trim();

export const myLicensesColumnPickerCode = `
import { MyLicenses } from '@spteck/spfx-react-controls';
import { SAMPLE_LICENSES } from './myData';

// Enable the built-in column picker with showColumnSelector.
// A subtle "Columns" button appears in the top-right corner of the grid.
// Clicking it opens a checkbox menu where the user can show or hide
// any column. The "License" column is always visible (pinned).

<MyLicenses
  licenses={SAMPLE_LICENSES}
  showColumnSelector
  style={{ height: 400 }}
/>
`.trim();
