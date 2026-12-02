import React, { useState, useCallback } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack } from '@spteck/spfx-react-controls';
import { MyLicenses } from '@spteck/spfx-react-controls';
import { myLicensesProps } from '../../data/componentProps';
import {
  myLicensesBasicCode,
  myLicensesLoadingCode,
  myLicensesErrorCode,
  myLicensesEmptyCode,
  myLicensesCustomIconCode,
  myLicensesGraphCode,
  myLicensesRowClickCode,
  myLicensesColumnPickerCode,
} from '../../data/myLicensesShowcaseCodeSamples';
import { SAMPLE_LICENSES } from '../../data/myLicensesShowcaseData';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const MyLicensesShowcase: React.FC = () => {
  // ── Simulated async load ─────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(false);
  const [showLoaded, setShowLoaded] = useState(false);

  const handleSimulateLoad = useCallback(() => {
    setIsLoading(true);
    setShowLoaded(false);
    setTimeout(() => {
      setIsLoading(false);
      setShowLoaded(true);
    }, 1800);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="MyLicenses"
        description="Displays software licenses in a sortable, resizable DetailsList. It accepts any license type (Microsoft 365, Adobe, GitHub, custom SaaS, etc.), while data fetching remains the consumer's responsibility."
      />

      {/* ── Loaded state ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Loaded State"
        description="License list pre-populated with sample data from multiple vendors. The grid supports column sorting and resizing. Status badges are colour-coded automatically."
        code={myLicensesBasicCode}
        properties={myLicensesProps}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <MyLicenses licenses={SAMPLE_LICENSES} />
        </Stack>
      </ShowcaseSection>

      {/* ── Loading skeleton ────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Loading State"
        description="Pass isLoading={true} while data is being fetched. An animated skeleton matching all five columns is shown."
        code={myLicensesLoadingCode}
      >
        <Stack style={{ width: '100%', height: 300 }}>
          <MyLicenses isLoading />
        </Stack>
      </ShowcaseSection>

      {/* ── Simulated async load ────────────────────────────────────────── */}
      <ShowcaseSection
        title="Simulated Async Load"
        description="Click the button to simulate a 1.8 s data fetch — the skeleton transitions to the populated grid."
        code={myLicensesBasicCode}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 420 }}>
          <button
            style={{ alignSelf: 'flex-start' }}
            onClick={handleSimulateLoad}
            disabled={isLoading}
          >
            {isLoading ? 'Loading…' : 'Simulate Fetch'}
          </button>
          <MyLicenses
            licenses={showLoaded ? SAMPLE_LICENSES : undefined}
            isLoading={isLoading}
          />
        </Stack>
      </ShowcaseSection>

      {/* ── Error state ─────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Error State"
        description="Pass an error string to show an error banner with an optional Retry button."
        code={myLicensesErrorCode}
      >
        <Stack style={{ width: '100%', maxWidth: 700 }}>
          <MyLicenses
            error="Failed to load license information. You may not have the required permissions."
            onRetry={() => alert('Retry clicked')}
          />
        </Stack>
      </ShowcaseSection>

      {/* ── Empty state ─────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Empty State"
        description="When licenses is an empty array, a friendly info message is shown."
        code={myLicensesEmptyCode}
      >
        <Stack style={{ width: '100%', maxWidth: 700 }}>
          <MyLicenses licenses={[]} />
        </Stack>
      </ShowcaseSection>

      {/* ── Custom empty message ────────────────────────────────────────── */}
      <ShowcaseSection
        title="Custom Empty Message"
        description="Override the default empty message via the noItemsMessage prop."
        code={myLicensesEmptyCode}
      >
        <Stack style={{ width: '100%', maxWidth: 700 }}>
          <MyLicenses licenses={[]} noItemsMessage="This user has no active software licenses." />
        </Stack>
      </ShowcaseSection>

      {/* ── Column picker ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Column Picker"
        description='A built-in &ldquo;Columns&rdquo; button in the top-right corner lets the user show or hide any column via a checkbox menu. The License column is always visible.'
        code={myLicensesColumnPickerCode}
        properties={myLicensesProps}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <MyLicenses licenses={SAMPLE_LICENSES} showColumnSelector />
        </Stack>
      </ShowcaseSection>

      {/* ── Row click ───────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Row Click"
        description="Use the onRowClick prop to handle row selection. Click any row in the example below."
        code={myLicensesRowClickCode}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <MyLicenses
            licenses={SAMPLE_LICENSES}
            onRowClick={(item) => alert(`Selected: ${item.name}`)}
          />
        </Stack>
      </ShowcaseSection>

      {/* ── Icon via iconUrl ────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Product Icons via iconUrl"
        description="Set iconUrl on each ILicense item to display a product icon in the License column. Any URL or data-URL is accepted. Icons that fail to load are hidden automatically."
        code={myLicensesCustomIconCode}
      >
        <Stack style={{ width: '100%', height: 300 }}>
          <MyLicenses licenses={SAMPLE_LICENSES.slice(0, 4)} />
        </Stack>
      </ShowcaseSection>

      {/* ── Microsoft Graph integration ─────────────────────────────────── */}
      <ShowcaseSection
        title="Microsoft Graph Integration"
        description="Map the raw Microsoft Graph /me/licenseDetails response to the generic ILicense shape before passing to the component."
        code={myLicensesGraphCode}
      >
        <Stack style={{ width: '100%', height: 300 }}>
          <MyLicenses licenses={SAMPLE_LICENSES.slice(0, 3)} />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
