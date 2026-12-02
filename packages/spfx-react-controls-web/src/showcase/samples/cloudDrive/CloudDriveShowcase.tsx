import React, { useState, useCallback } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack } from '@spteck/spfx-react-controls';
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';
import { useWebTheme } from '../../../providers/WebThemeContext';
import { cloudDriveProps } from '../../data/componentProps';
import {
  cloudDriveBasicCode,
  cloudDriveLoadingCode,
  cloudDriveErrorCode,
  cloudDriveEmptyCode,
  cloudDriveWarningCode,
  cloudDriveCriticalCode,
  cloudDriveCustomOpenCode,
  cloudDriveGoogleCode,
} from '../../data/cloudDriveShowcaseCodeSamples';
import {
  SAMPLE_DRIVE,
  SAMPLE_DRIVE_ALMOST_FULL,
  SAMPLE_DRIVE_WARNING,
  SAMPLE_DRIVE_NO_QUOTA,
  SAMPLE_DRIVE_GOOGLE,
} from '../../data/cloudDriveShowcaseData';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const CloudDriveShowcase: React.FC = () => {
  const { theme } = useWebTheme();
  // ── Simulated async load ─────────────────────────────────────────────────
  const [driveInfo, setDriveInfo] = useState<ICloudDriveInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleFetch = useCallback(() => {
    setIsLoading(true);
    setError(undefined);
    setDriveInfo(null);
    setTimeout(() => {
      setDriveInfo(SAMPLE_DRIVE);
      setIsLoading(false);
    }, 1500);
  }, []);

  const handleRetry = useCallback(() => {
    handleFetch();
  }, [handleFetch]);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="CloudDrive"
        description="Displays cloud storage information for any provider (OneDrive, Google Drive, Dropbox, Box, etc.) in a clean card-based layout. Fully data-agnostic — all data fetching and navigation are handled by the caller via props. Shows used/available/deleted quota with a dynamic progress bar, a storage distribution chart, and drive details."
      />

      {/* ── Basic demo ─────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Normal State"
        description="Full drive information with storage quota bar (brand colour = normal usage ≤70%). The progress bar colour changes to yellow above 70% and red above 90%. Click any detail to expand the accordion."
        code={cloudDriveBasicCode}
        properties={cloudDriveProps}
      >
        <Stack
          direction="horizontal"
          gap="l"
          style={{ maxWidth: 900, width: '100%' }}
        >
          <Stack style={{ flex: 1, minWidth: 280, maxWidth: 420 }}>
            <CloudDrive driveInfo={SAMPLE_DRIVE} theme={theme} />
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ── Warning state (70–90%) ──────────────────────────────────────── */}
      <ShowcaseSection
        title="Warning State (storage > 70%)"
        description="When the used quota exceeds 70% of the total, the progress bar turns yellow to warn the user."
        code={cloudDriveWarningCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive driveInfo={SAMPLE_DRIVE_WARNING} theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── Critical state (>90%) ──────────────────────────────────────── */}
      <ShowcaseSection
        title="Critical State (storage > 90%)"
        description="When the used quota exceeds 90%, the progress bar turns red to alert the user that their drive is almost full."
        code={cloudDriveCriticalCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive driveInfo={SAMPLE_DRIVE_ALMOST_FULL} theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── Google Drive example ───────────────────────────────────────── */}
      <ShowcaseSection
        title="Google Drive Example"
        description="The component is provider-agnostic. Set the provider field to 'googledrive' (or any identifier) and it renders identically."
        code={cloudDriveGoogleCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive driveInfo={SAMPLE_DRIVE_GOOGLE} openLabel="Open Google Drive" theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── No quota ───────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="No Quota Information"
        description="When the drive object has no quota (e.g. a document library), the storage card is omitted and only the header and details accordion are shown."
        code={cloudDriveBasicCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive driveInfo={SAMPLE_DRIVE_NO_QUOTA} theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── Loading state ──────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Loading State (Skeleton)"
        description="When isLoading is true and no driveInfo has been passed yet, the component renders animated skeleton placeholders."
        code={cloudDriveLoadingCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive isLoading theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── Simulated async load ───────────────────────────────────────── */}
      <ShowcaseSection
        title="Simulated Async Load"
        description="Click the button above to trigger a 1.5 s simulated fetch. The skeleton displays during loading, then transitions to the populated view."
        code={cloudDriveBasicCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 420, width: '100%' }}>
          <button
            onClick={handleFetch}
            style={{ alignSelf: 'flex-start', cursor: 'pointer' }}
          >
            {isLoading ? 'Loading…' : 'Fetch Drive Info'}
          </button>
          <CloudDrive
            driveInfo={driveInfo}
            isLoading={isLoading}
            error={error}
            onRetry={handleRetry}
            theme={theme}
          />
        </Stack>
      </ShowcaseSection>

      {/* ── Error state ────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Error State"
        description="Pass an error string to replace the component with a contextual error message and an optional Retry button."
        code={cloudDriveErrorCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive
            error="Failed to load drive information. Please check your permissions and try again."
            onRetry={() => undefined}
            theme={theme}
          />
        </Stack>
      </ShowcaseSection>

      {/* ── Empty state ────────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Empty State"
        description="When no driveInfo, no loading, and no error are provided, the component renders a built-in empty state message."
        code={cloudDriveEmptyCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive theme={theme} />
        </Stack>
      </ShowcaseSection>

      {/* ── Custom open handler ────────────────────────────────────────── */}
      <ShowcaseSection
        title="Custom Open Handler & Label"
        description="Override the default window.open behaviour via onOpen, and customise the button text with openLabel."
        code={cloudDriveCustomOpenCode}
      >
        <Stack style={{ maxWidth: 420, width: '100%' }}>
          <CloudDrive
            driveInfo={SAMPLE_DRIVE}
            openLabel="Launch Drive"
            onOpen={() => alert('Custom open handler called!')}
            theme={theme}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
