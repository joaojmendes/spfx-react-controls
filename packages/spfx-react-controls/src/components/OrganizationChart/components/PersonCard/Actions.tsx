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
  FluentProvider,
  IdPrefixProvider,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Tooltip,
} from '@fluentui/react-components';

import { ECardActions } from '../../constants/ECardActions';
import { css } from '@emotion/css';
import { useOrganizationChartStrings } from '../../../../hooks/useLocalizationStrings';
import { useSPFxTheme } from '../../../../spfx';

export interface IActionsProps {
  onActionClick?: (action: string) => void;
}

export const Actions: React.FunctionComponent<IActionsProps> = (
  props: React.PropsWithChildren<IActionsProps>
) => {
  const strings = useOrganizationChartStrings();
  const { onActionClick } = props;
  const theme = useSPFxTheme()?.theme;
  const handleMenuItemClick = (
    actionKey: string,
    event: React.MouseEvent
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

  return (
    <IdPrefixProvider value="person-card-actions">
      <FluentProvider theme={theme} applyStylesToPortals={true}>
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
                <MenuItem
                  icon={<ChatRegular />}
                  onClick={(ev) => handleMenuItemClick(ECardActions.Chat, ev)}
                >
                  {strings.startChat}
                </MenuItem>
                <MenuItem
                  icon={<MailRegular />}
                  onClick={(ev) => handleMenuItemClick(ECardActions.Mail, ev)}
                >
                  {strings.sendEmail}
                </MenuItem>
                <MenuItem
                  icon={<CallRegular />}
                  onClick={(ev) => handleMenuItemClick(ECardActions.Call, ev)}
                >
                  {strings.makeCall}
                </MenuItem>
                <MenuItem
                  icon={<ChatVideoRegular />}
                  onClick={(ev) => handleMenuItemClick(ECardActions.Video, ev)}
                >
                  {strings.startVideoCall}
                </MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </div>
      </FluentProvider>
    </IdPrefixProvider>
  );
};
