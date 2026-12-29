import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { StackV2 } from '../../../Stack';
import { getStatusColor } from '../serviceHealthUtils';

interface IStatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<IStatusBadgeProps> = ({ status }) => (
  <StackV2
    direction="horizontal"
    alignItems="center"
    gap={tokens.spacingHorizontalXS}
    paddingRight={tokens.spacingHorizontalL}
  >
    <Icon
      icon="fluent:circle-12-filled"
      width={18}
      height={18}
      color={getStatusColor(status)}
    />

  </StackV2>
);
