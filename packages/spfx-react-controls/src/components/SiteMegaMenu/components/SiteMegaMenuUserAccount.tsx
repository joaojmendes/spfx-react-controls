import * as React from 'react';
import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
} from '@fluentui/react-components';
import { UserCard } from '../../UserCard';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { useSiteMegaMenuOrganizationName } from '../hooks/useSiteMegaMenuOrganizationName';
import { useSiteMegaMenuUserStyles } from '../hooks/useSiteMegaMenuUserStyles';
import { resolveSiteMegaMenuUser } from '../utils/resolveSiteMegaMenuUser';
import type { ISiteMegaMenuUserAccountProps } from '../models/ISiteMegaMenuUserAccountProps';
import { SiteMegaMenuUserPanel } from './SiteMegaMenuUserPanel';

export const SiteMegaMenuUserAccount: React.FC<ISiteMegaMenuUserAccountProps> = ({
  context,
}) => {
  const strings = useSiteMegaMenuStrings();
  const styles = useSiteMegaMenuUserStyles();
  const [isOpen, setIsOpen] = React.useState(false);
  const organizationName = useSiteMegaMenuOrganizationName(context, isOpen);
  const user = React.useMemo(() => resolveSiteMegaMenuUser(context), [context]);

  if (!user) return null;

  const label = `${strings.WorkspaceMenuUserAccountLabel}: ${user.displayName}`;

  return (
    <Popover
      open={isOpen}
      onOpenChange={(_event, data) => setIsOpen(data.open)}
      positioning="below-end"
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>
        <Button
          appearance="transparent"
          shape="circular"
          className={styles.trigger}
          aria-label={label}
          title={user.displayName}
          icon={{
            style: { width: 'auto', height: 'auto' },
            children: (
              <UserCard
                user={{ displayName: user.displayName, userPhoto: user.photoUrl }}
                avatarOnly
                showHoverCard={false}
                showPresence={false}
              />
            ),
          }}
        />
      </PopoverTrigger>
      <PopoverSurface aria-label={label} className={styles.surface}>
        <SiteMegaMenuUserPanel user={user} organizationName={organizationName} />
      </PopoverSurface>
    </Popover>
  );
};

SiteMegaMenuUserAccount.displayName = 'SiteMegaMenuUserAccount';
