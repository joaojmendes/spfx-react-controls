import * as React from 'react';
import {
  Badge,
  Button,
  Card,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Radio,
  RadioGroup,
  tokens,
} from '@fluentui/react-components';
import { LockClosedRegular, ShieldCheckmarkRegular } from '@fluentui/react-icons';
import {
  PermissionLevel,
  SecurityTrimmedControl,
  Stack,
  TypographyControl,
  type SecurityTrimmedPermission,
} from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { securityTrimmedControlProps } from '../../data/componentProps';
import { securityTrimmedControlBasicCode } from '../../data/securityTrimmedControlShowcaseCodeSamples';

type DemoRole = 'owner' | 'reader';
const DEMO_MANAGE_WEB_PERMISSION = {
  value: { High: 0, Low: 1 },
};

interface ISecurityTrimmedControlShowcaseProps {
  permission?: SecurityTrimmedPermission;
}

export const SecurityTrimmedControlShowcase: React.FC<
  ISecurityTrimmedControlShowcaseProps
> = ({ permission }) => {
  const [role, setRole] = React.useState<DemoRole>('owner');
  const usesLivePermission = Boolean(permission);
  const requiredPermission = permission ?? DEMO_MANAGE_WEB_PERMISSION;

  const checkPermissions = React.useCallback(
    async (): Promise<boolean> => role === 'owner',
    [role],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="SecurityTrimmedControl"
        description="Conditionally render SharePoint UI from effective web, list, item, or folder permissions."
        badge="New"
      />

      <ShowcaseSection
        title="Permission-aware actions"
        description="Switch between owner and reader access. The protected Fluent UI content appears only when the simulated permission check succeeds."
        code={securityTrimmedControlBasicCode}
        properties={securityTrimmedControlProps}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            {usesLivePermission ? (
              <Badge appearance="tint" color="informative">
                Live SharePoint permission check
              </Badge>
            ) : (
              <Stack direction="horizontal" gap="m" alignItems="center" wrap>
                <RadioGroup
                  value={role}
                  onChange={(_, data) => {
                    if (data.value === 'owner' || data.value === 'reader') {
                      setRole(data.value);
                    }
                  }}
                  aria-label="Simulated permission role"
                  layout="horizontal"
                >
                  <Radio value="owner" label="Site owner" />
                  <Radio value="reader" label="Reader" />
                </RadioGroup>
                <Badge
                  appearance="tint"
                  color={role === 'owner' ? 'success' : 'warning'}
                >
                  {role === 'owner' ? 'manageWeb granted' : 'manageWeb denied'}
                </Badge>
              </Stack>
            )}

            <SecurityTrimmedControl
              level={PermissionLevel.currentWeb}
              permissions={[requiredPermission]}
              checkPermissions={usesLivePermission ? undefined : checkPermissions}
              showLoadingAnimation
              loadingMessage="Checking site permissions"
              noPermissionsControl={
                <MessageBar intent="warning" layout="multiline">
                  <MessageBarBody>
                    <MessageBarTitle>Read-only access</MessageBarTitle>
                    <TypographyControl fontSize="s" wrap>
                      The current user cannot manage this SharePoint site.
                    </TypographyControl>
                  </MessageBarBody>
                </MessageBar>
              }
            >
              <MessageBar intent="success" layout="multiline">
                <MessageBarBody>
                  <MessageBarTitle>Site administration available</MessageBarTitle>
                  <Stack direction="vertical" gap="s" alignItems="flex-start">
                    <TypographyControl fontSize="s" wrap>
                      The permission check matched the manage-web permission.
                    </TypographyControl>
                    <Button
                      appearance="primary"
                      icon={<ShieldCheckmarkRegular />}
                    >
                      Configure site
                    </Button>
                  </Stack>
                </MessageBarBody>
              </MessageBar>
            </SecurityTrimmedControl>

            <MessageBar intent="info" layout="multiline">
              <MessageBarBody>
                <MessageBarTitle>UX trimming, not an authorization boundary</MessageBarTitle>
                <Stack direction="vertical" gap="xs">
                  <TypographyControl
                    fontSize="s"
                    color={tokens.colorNeutralForeground2}
                    wrap
                  >
                    Keep SharePoint or API permissions as the final security
                    boundary for every read and write.
                  </TypographyControl>
                  <Stack direction="horizontal" gap="xs" alignItems="center">
                    <LockClosedRegular aria-hidden />
                    <TypographyControl fontSize="xs">
                      Current web, current list, remote web, list, item, and
                      folder targets are supported.
                    </TypographyControl>
                  </Stack>
                </Stack>
              </MessageBarBody>
            </MessageBar>
          </Stack>
        </Card>
      </ShowcaseSection>
    </Stack>
  );
};

export default SecurityTrimmedControlShowcase;

