import React from 'react';
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Tooltip,
} from '@fluentui/react-components';
import {
  CallRegular,
  ChatRegular,
  ChatVideoRegular,
  MailRegular,
  MoreVertical24Filled,
  MoreVertical24Regular,
  bundleIcon,
} from '@fluentui/react-icons';

import type { IMemberCardActionsProps } from './IMemberCardActionsProps';
import type { ITeamMember } from './ITeamMember';
import { css } from '@emotion/css';
import { useMyTeamStrings } from '../../hooks/useLocalizationStrings';

const MoreIcon = bundleIcon(MoreVertical24Filled, MoreVertical24Regular);

export const MemberCardActions: React.FC<IMemberCardActionsProps> = React.memo(
  ({ member, onEmail, onTeamsChat, onTeamsCall, onTeamsVideo }) => {
    const strings = useMyTeamStrings();
    const handle = (
      action: (m: ITeamMember) => void,
      e: React.MouseEvent
    ): void => {
      e.stopPropagation();
      e.preventDefault();
      action(member);
    };

  const containerStyles = css({
    position: "absolute",
    top: 5,
    right: 5,
  });



    return (
      <div className={containerStyles} onClick={(e) => e.stopPropagation()}>
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <Tooltip content={strings.actions} relationship="label">
              <MenuButton
                appearance="subtle"
                icon={<MoreIcon />}
                size="small"
                onClick={(e) => e.stopPropagation()}
              />
            </Tooltip>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              {onTeamsChat && (
                <MenuItem
                  icon={<ChatRegular />}
                  onClick={(e) => handle(onTeamsChat, e)}
                >
                  {strings.startChat}
                </MenuItem>
              )}
              {onEmail && (
                <MenuItem
                  icon={<MailRegular />}
                  onClick={(e) => handle(onEmail, e)}
                >
                  {strings.sendEmail}
                </MenuItem>
              )}
              {onTeamsCall && (
                <MenuItem
                  icon={<CallRegular />}
                  onClick={(e) => handle(onTeamsCall, e)}
                >
                  {strings.makeCall}
                </MenuItem>
              )}
              {onTeamsVideo && (
                <MenuItem
                  icon={<ChatVideoRegular />}
                  onClick={(e) => handle(onTeamsVideo, e)}
                >
                  {strings.startVideoCall}
                </MenuItem>
              )}
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    );
  }
);

MemberCardActions.displayName = 'MemberCardActions';
