import * as React from "react";

import {
  CallRegular,
  ChatRegular,
  ChatVideoRegular,
  MailRegular,
  MoreVertical24Filled,
  MoreVertical24Regular,
  bundleIcon,
} from "@fluentui/react-icons";
 
import {
  FluentProvider,
  IdPrefixProvider,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Theme,
  Tooltip,
} from "@fluentui/react-components";

 
import { css } from "@emotion/css";
import { ECardActions } from '../../OrganizationChart/constants/ECardActions';
import { IOrganizationNode, IManager, IUserProfile } from "../model/IUserData";
import { useCompanyDirectoryStrings } from '../../../hooks/useLocalizationStrings';
import { useSPFxTheme } from '../../../spfx/useSPFxTheme';

const MoreIcon = bundleIcon(MoreVertical24Filled, MoreVertical24Regular);

export interface IActionsProps {
  onActionClick?: (action: string) => void;
  person?: IOrganizationNode | IManager | IUserProfile;
}

export const Actions: React.FunctionComponent<IActionsProps> = (
  props: React.PropsWithChildren<IActionsProps>
) => {
  const strings = useCompanyDirectoryStrings();
  const { onActionClick, person } = props;
  const theme = useSPFxTheme()?.theme;
  const handleMenuItemClick = (
    actionKey: string,
    event: React.MouseEvent
  ): void => {
    event.stopPropagation();
    event.preventDefault();
    onActionClick?.(actionKey);
  };

  const handleMenuTriggerClick = (
    event: React.MouseEvent,
  ): void => {
    event.stopPropagation();
  };

  const containerStyles = css({
    position: "absolute",
    top: 5,
    right: 5,
  });

 const enableAction = React.useMemo(
   () => (action: ECardActions) => {
     const user = person as IOrganizationNode & IManager & IUserProfile;
     if (!person) return false;
      switch (action) {
        case ECardActions.Call:
        case ECardActions.Video:
          return  Boolean(user?.phone ?? user?.mobilePhone);
        case ECardActions.Chat:
          return Boolean(user.mail || user.userPrincipalName);
        case ECardActions.Mail:
          return Boolean(user.mail);
        default:
          return false;
      } 
   },
   [person]
 );

  return (
    <IdPrefixProvider value="person-card-actions">
    <FluentProvider theme={theme as Theme} applyStylesToPortals={true}>
    {/* The Tooltip wraps the whole Menu container, never the MenuTrigger
        child: a Tooltip between MenuTrigger and MenuButton breaks its
        handlers (microsoft/fluentui#35297). */}
    <Tooltip content={strings.actions} relationship="label">
    <div className={containerStyles} onClick={handleMenuTriggerClick}>
      <Menu>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            appearance="subtle"
            icon={<MoreIcon />}
            onClick={handleMenuTriggerClick}
             disabled={
               !enableAction(ECardActions.Call) &&
               !enableAction(ECardActions.Video) &&
               !enableAction(ECardActions.Chat) &&
               !enableAction(ECardActions.Mail)
             }
            title={strings.actions}
            size="small"
          />
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            <MenuItem
              icon={<ChatRegular />}
              onClick={(ev) => handleMenuItemClick(ECardActions.Chat, ev)}
              disabled={!enableAction(ECardActions.Chat)}
            >
              {strings.startChat}
            </MenuItem>
            <MenuItem
              icon={<MailRegular />}
              onClick={(ev) => handleMenuItemClick(ECardActions.Mail, ev)}
              disabled={!enableAction(ECardActions.Mail)}
            >
              {strings.sendEmail}
            </MenuItem>
            <MenuItem
              icon={<CallRegular />}
              onClick={(ev) => handleMenuItemClick(ECardActions.Call, ev)}
              disabled={!enableAction(ECardActions.Call)}
            >
              {strings.makeCall}
            </MenuItem>
            <MenuItem
              icon={<ChatVideoRegular />}
              onClick={(ev) => handleMenuItemClick(ECardActions.Video, ev)}
              disabled={!enableAction(ECardActions.Video)}
            >
              {strings.startVideoCall}
            </MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
    </div>
    </Tooltip>
    </FluentProvider>
    </IdPrefixProvider>
  );
};
