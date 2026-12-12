// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';

import {
  CallRegular,
  ChatRegular,
  ChatVideoRegular,
  MailRegular,
  MoreVertical24Filled,
  MoreVertical24Regular,
  bundleIcon,
} from '@fluentui/react-icons';
import {
  IdPrefixProvider,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Tooltip,
} from '@fluentui/react-components';
import { css } from '@emotion/css';

import type { IOrganizationChartStrings } from '../../models/IOrganizationChartStrings';
import type { TPersonCardActionName } from '../../models/TPersonCardActionName';
import type { TPersonCardActions } from '../../models/TPersonCardActions';

export interface IPersonCardActionsProps {
  onActionClick?: (action: TPersonCardActionName) => void;
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
}

export const PersonCardActions: React.FunctionComponent<
  React.PropsWithChildren<IPersonCardActionsProps>
> = (props) => {
  const { onActionClick, actions, strings } = props;

  const handleMenuItemClick = (
    actionKey: TPersonCardActionName,
    event: React.MouseEvent,
  ): void => {
    event.stopPropagation();
    event.preventDefault();
    onActionClick?.(actionKey);
  };

  const handleMenuTriggerClick = (event: React.MouseEvent): void => {
    event.stopPropagation();
  };

  const MoreIcon = bundleIcon(MoreVertical24Filled, MoreVertical24Regular);

  const containerStyles = css({
    position: 'absolute',
    top: 5,
    right: 5,
  });

  const menuItems: Array<{
    action: TPersonCardActionName;
    icon: React.ReactElement;
    label: string;
  }> = [
    { action: 'chat', icon: <ChatRegular />, label: strings.startChat },
    { action: 'mail', icon: <MailRegular />, label: strings.sendEmail },
    { action: 'call', icon: <CallRegular />, label: strings.makeCall },
    {
      action: 'video',
      icon: <ChatVideoRegular />,
      label: strings.startVideoCall,
    },
  ];

  const visibleItems = menuItems.filter((item) => actions?.[item.action] !== false);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <IdPrefixProvider value="person-card-actions">
      <div className={containerStyles} onClick={handleMenuTriggerClick}>
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <Tooltip content={strings.actions} relationship="label">
              <MenuButton
                appearance="subtle"
                icon={<MoreIcon />}
                onClick={handleMenuTriggerClick}
                size="small"
              />
            </Tooltip>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              {visibleItems.map((item) => (
                <MenuItem
                  key={item.action}
                  icon={item.icon}
                  onClick={(ev) => handleMenuItemClick(item.action, ev)}
                >
                  {item.label}
                </MenuItem>
              ))}
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    </IdPrefixProvider>
  );
};