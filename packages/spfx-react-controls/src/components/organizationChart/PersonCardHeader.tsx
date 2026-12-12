// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';

import {
  Body1Strong,
  Caption1,
  tokens,
} from '@fluentui/react-components';
import type { AvatarSize } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';

import { CustomTooltip } from '../CustomTooltip';
import { UserCard } from '../userCard';
import { StackV2 as Stack } from '../stack';
import type { IPerson } from '../../models/IPerson';
import { usePersonCardStyles } from './usePersonCardStyles';

export interface IPersonCardHeaderProps {
  person: IPerson;
  avatarSize?: AvatarSize;
  isManager?: boolean;
  totalDirectReports?: number;
  isCurrentUser?: boolean;
  context?: BaseComponentContext;
}

export const PersonCardHeader: React.FunctionComponent<
  React.PropsWithChildren<IPersonCardHeaderProps>
> = (props): JSX.Element => {
  const { person, avatarSize, totalDirectReports, context } = props;
  const { displayName, jobTitle, userPrincipalName } = person;
  const { styles } = usePersonCardStyles();

  return (
    <Stack
      gap="15px"
      direction="horizontal"
      className={styles.headerContainer}
      justifyContent="start"
      alignItems="center"
    >
      <UserCard
        userId={userPrincipalName}
        avatarSize={avatarSize ?? 32}
        context={context}
        avatarOnly={true}
      />
      <Stack justifyContent="start">
        <Stack
          direction="horizontal"
          gap={'10px'}
          justifyContent="space-between"
          alignItems="center"
        >
          <CustomTooltip
            content={`${displayName}${totalDirectReports ? `, Direct Reports (${totalDirectReports})` : ''}`}
            relationship="label"
          >
            <Body1Strong className={styles.textStyle}>
              {displayName}{' '}
              {totalDirectReports ? (
                <Caption1
                  style={{
                    color: tokens.colorBrandBackground,
                    fontWeight: 600,
                  }}
                >
                  {` (${totalDirectReports})`}
                </Caption1>
              ) : null}
            </Body1Strong>
          </CustomTooltip>
        </Stack>

        <CustomTooltip
          content={jobTitle ?? 'Job title not defined'}
          relationship="label"
        >
          <Caption1 className={styles.textStyle}>
            {jobTitle ?? 'Job title not defined'}
          </Caption1>
        </CustomTooltip>
      </Stack>
    </Stack>
  );
};