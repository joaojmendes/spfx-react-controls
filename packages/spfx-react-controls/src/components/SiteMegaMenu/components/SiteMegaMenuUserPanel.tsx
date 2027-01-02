import * as React from 'react';
import { Button, Link, tokens } from '@fluentui/react-components';
import { PersonAddRegular } from '@fluentui/react-icons';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { UserCard } from '../../UserCard';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { useSiteMegaMenuUserStyles } from '../hooks/useSiteMegaMenuUserStyles';
import type { ISiteMegaMenuUserPanelProps } from '../models/ISiteMegaMenuUserPanelProps';

export const SiteMegaMenuUserPanel: React.FC<ISiteMegaMenuUserPanelProps> = ({
  user,
  organizationName,
}) => {
  const strings = useSiteMegaMenuStrings();
  const styles = useSiteMegaMenuUserStyles();

  return (
    <StackV2>
      <StackV2
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        gap="m"
        padding={tokens.spacingHorizontalL}
      >
        <TypographyControl fontSize="s" numberOfLines={1}>
          {organizationName ?? ''}
        </TypographyControl>
        <Link href={user.signOutUrl}>{strings.WorkspaceMenuUserSignOutLabel}</Link>
      </StackV2>

      <StackV2
        direction="horizontal"
        alignItems="center"
        gap="l"
        paddingLeft={tokens.spacingHorizontalL}
        paddingRight={tokens.spacingHorizontalL}
        paddingBottom={tokens.spacingVerticalL}
      >
        <UserCard
          user={{ displayName: user.displayName, mail: user.email, userPhoto: user.photoUrl }}
          avatarSize={96}
          avatarOnly
          showHoverCard={false}
          showPresence={false}
        />
        <StackV2 className={styles.details} alignItems="flex-start" gap="xs">
          <TypographyControl fontSize="l" fontWeight="semibold" numberOfLines={1}>
            {user.displayName}
          </TypographyControl>
          <TypographyControl fontSize="s" numberOfLines={1}>
            {user.email}
          </TypographyControl>
          <Link href={user.accountUrl} target="_blank" rel="noopener noreferrer">
            {strings.WorkspaceMenuUserViewAccountLabel}
          </Link>
          {user.profileUrl && (
            <Link href={user.profileUrl} target="_blank" rel="noopener noreferrer">
              {strings.WorkspaceMenuUserProfileLabel}
            </Link>
          )}
        </StackV2>
      </StackV2>

      <Button
        as="a"
        href={user.switchAccountUrl}
        appearance="subtle"
        size="large"
        icon={<PersonAddRegular />}
        className={styles.switchAccount}
      >
        {strings.WorkspaceMenuUserSwitchAccountLabel}
      </Button>
    </StackV2>
  );
};

SiteMegaMenuUserPanel.displayName = 'SiteMegaMenuUserPanel';
