import React, { useState } from 'react';
import { MessageBar, MessageBarBody, tokens } from '@fluentui/react-components';
import { CheckmarkCircle24Regular } from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TypographyControl, UserProfile, UserProfileMode } from '@spteck/spfx-react-controls';
import type { IUserProfileData } from '@spteck/spfx-react-controls';
import {
  userProfileEditCode,
  userProfileNewCode,
  userProfileLoadingCode,
  userProfileReadOnlyCode,
} from '../../data/userProfileShowcaseCodeSamples';

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

const SAMPLE_USER: IUserProfileData = {
  displayName: 'Jane Smith',
  givenName: 'Jane',
  surname: 'Smith',
  jobTitle: 'Senior Software Engineer',
  department: 'Engineering',
  companyName: 'Contoso Ltd.',
  employeeId: 'E-10042',
  employeeType: 'Employee',
  mail: 'jane.smith@contoso.com',
  mobilePhone: '+1 555 000 1234',
  businessPhones: ['+1 555 000 5678'],
  officeLocation: 'Building A, Floor 3',
  city: 'Seattle',
  state: 'WA',
  country: 'US',
  postalCode: '98101',
  streetAddress: '123 Main Street',
  usageLocation: 'US',
  accountEnabled: true,
  userType: 'Member',
  preferredLanguage: 'en-US',
  mailNickname: 'jsmith',
};

// ---------------------------------------------------------------------------
// Showcase component
// ---------------------------------------------------------------------------

const CONTAINER_HEIGHT = 620;

export const UserProfileShowcase: React.FC = () => {
  // ── Edit mode state ──────────────────────────────────────────────────────
  const [editUser, setEditUser] = useState<IUserProfileData>(SAMPLE_USER);
  const [editStatus, setEditStatus] = useState<string | null>(null);

  const handleUpdate = async (data: IUserProfileData) => {
    // Simulate an async API call
    await new Promise<void>((resolve) => setTimeout(resolve, 1200));
    setEditUser(data);
    setEditStatus('Profile updated successfully.');
    setTimeout(() => setEditStatus(null), 3500);
  };

  const handleDelete = async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setEditStatus('User deleted. (Demo only — record not actually removed.)');
    setTimeout(() => setEditStatus(null), 3500);
  };

  // ── New mode state ───────────────────────────────────────────────────────
  const [newStatus, setNewStatus] = useState<string | null>(null);

  const handleCreate = async (data: IUserProfileData) => {
    await new Promise<void>((resolve) => setTimeout(resolve, 1200));
    setNewStatus(`User "${data.displayName || data.givenName || 'unknown'}" created successfully.`);
    setTimeout(() => setNewStatus(null), 3500);
  };

  // ── Loading state demo ───────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(true);
  const [loadedUser, setLoadedUser] = useState<IUserProfileData | undefined>(undefined);

  const simulateFetch = () => {
    setIsLoading(true);
    setLoadedUser(undefined);
    setTimeout(() => {
      setLoadedUser(SAMPLE_USER);
      setIsLoading(false);
    }, 2000);
  };

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="User Profile"
        description="Full-featured user profile form with CRUD mode switching, async operation states, and skeleton loading. Platform-agnostic — data fetching and saving are handled entirely by the caller via callbacks."
      />

      {/* ── Edit Mode ─────────────────────────────────────────── */}
      <ShowcaseSection
        title="Edit Mode"
        description="Pass mode='edit' with canUpdate and/or canDelete. The Update button is disabled until a field changes. Async callbacks keep the form in a saving state with a ProgressBar until they resolve."
        code={userProfileEditCode}
        previewStyle={{ padding: 0, overflow: 'hidden' }}
      >
        <Stack direction="vertical" gap="s" style={{ height: CONTAINER_HEIGHT }}>
          {editStatus && (
            <MessageBar intent="success" style={{ flexShrink: 0 }}>
              <MessageBarBody>
                <Stack direction="horizontal" gap="xs" alignItems="center">
                  <CheckmarkCircle24Regular style={{ color: tokens.colorStatusSuccessForeground1 }} />
                  <TypographyControl fontSize="s">{editStatus}</TypographyControl>
                </Stack>
              </MessageBarBody>
            </MessageBar>
          )}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <UserProfile
              mode={UserProfileMode.Edit}
              userData={editUser}
              canUpdate
              canDelete
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onReset={() => setEditStatus(null)}
            />
          </div>
        </Stack>
      </ShowcaseSection>

      {/* ── New Mode ──────────────────────────────────────────── */}
      <ShowcaseSection
        title="New Mode"
        description="Pass mode='new' with canCreate. The form starts empty. The Create button is always enabled (no change-detection guard — the form is always 'new data')."
        code={userProfileNewCode}
        previewStyle={{ padding: 0, overflow: 'hidden' }}
      >
        <Stack direction="vertical" gap="s" style={{ height: CONTAINER_HEIGHT }}>
          {newStatus && (
            <MessageBar intent="success" style={{ flexShrink: 0 }}>
              <MessageBarBody>
                <Stack direction="horizontal" gap="xs" alignItems="center">
                  <CheckmarkCircle24Regular style={{ color: tokens.colorStatusSuccessForeground1 }} />
                  <TypographyControl fontSize="s">{newStatus}</TypographyControl>
                </Stack>
              </MessageBarBody>
            </MessageBar>
          )}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <UserProfile
              mode={UserProfileMode.New}
              canCreate
              onCreate={handleCreate}
            />
          </div>
        </Stack>
      </ShowcaseSection>

      {/* ── Loading State ─────────────────────────────────────── */}
      <ShowcaseSection
        title="Loading State"
        description="Pass isLoadingData={true} while fetching. The component renders an Accordion-shaped skeleton that matches the form layout so there is no layout shift on load."
        code={userProfileLoadingCode}
        previewStyle={{ padding: 0, overflow: 'hidden' }}
      >
        <Stack direction="vertical" gap="s" style={{ height: CONTAINER_HEIGHT }}>
          <Stack
            direction="horizontal"
            gap="s"
            padding={`${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`}
            style={{ flexShrink: 0 }}
          >
            <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
              {isLoading ? 'Fetching user data…' : 'Data loaded.'}
            </TypographyControl>
            <button
              onClick={simulateFetch}
              style={{
                marginLeft: 'auto',
                cursor: 'pointer',
                padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
                borderRadius: tokens.borderRadiusMedium,
                border: `1px solid ${tokens.colorNeutralStroke1}`,
                background: tokens.colorNeutralBackground1,
                color: tokens.colorNeutralForeground1,
                fontSize: tokens.fontSizeBase200,
              }}
            >
              Re-fetch (2 s delay)
            </button>
          </Stack>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <UserProfile
              mode={UserProfileMode.Edit}
              userData={loadedUser}
              isLoadingData={isLoading}
              canUpdate
              canDelete
              onUpdate={async (data) => { setLoadedUser(data); }}
              onDelete={async () => {}}
            />
          </div>
        </Stack>
      </ShowcaseSection>

      {/* ── Read-only (no permissions) ────────────────────────── */}
      <ShowcaseSection
        title="Read-only (no permissions)"
        description="When no can* flags are provided the form renders with no action buttons. Fields are still visible and readable but no operations are available."
        code={userProfileReadOnlyCode}
        previewStyle={{ padding: 0, overflow: 'hidden' }}
      >
        <div style={{ height: CONTAINER_HEIGHT, overflow: 'hidden' }}>
          <UserProfile
            mode={UserProfileMode.Edit}
            userData={SAMPLE_USER}
          />
        </div>
      </ShowcaseSection>
    </Stack>
  );
};
