import React from 'react';
import { Avatar, Badge } from '@fluentui/react-components';
import {
  Stack,
  TypographyControl,
  type IColumn,
  type IDetailsListGroup,
} from '@spteck/spfx-react-controls';

import { sampleData, type SampleRow } from '../../data/dataShowcaseData';

export const detailsListFrameStyle: React.CSSProperties = {
  width: '100%',
};

export const sampleDetailsColumns: readonly IColumn<SampleRow>[] = [
  {
    key: 'name',
    name: 'Employee',
    fieldName: 'name',
    minWidth: 190,
    maxWidth: 320,
    flexGrow: 2,
    isResizable: true,
    isRowHeader: true,
    onRender: (item) => (
      <Stack direction="horizontal" alignItems="center" gap="s" width="100%">
        <Avatar name={item.name} size={24} color="colorful" />
        <TypographyControl truncate>{item.name}</TypographyControl>
      </Stack>
    ),
  },
  {
    key: 'role',
    name: 'Role',
    fieldName: 'role',
    minWidth: 140,
    maxWidth: 240,
    flexGrow: 1,
    isResizable: true,
  },
  {
    key: 'department',
    name: 'Department',
    fieldName: 'department',
    minWidth: 150,
    maxWidth: 260,
    flexGrow: 1,
    isResizable: true,
  },
  {
    key: 'status',
    name: 'Status',
    fieldName: 'status',
    minWidth: 120,
    maxWidth: 180,
    onRender: (item) => (
      <Badge appearance="tint" color={item.status === 'Active' ? 'success' : 'warning'}>
        {item.status}
      </Badge>
    ),
  },
];

export const groupedDetailsItems = [...sampleData].sort((left, right) =>
  left.department.localeCompare(right.department),
);

export const groupedDetailsGroups = groupedDetailsItems.reduce<IDetailsListGroup<SampleRow>[]>(
  (groups, item, itemIndex) => {
    const currentGroup = groups[groups.length - 1];
    if (currentGroup?.name === item.department) {
      currentGroup.count += 1;
    } else {
      groups.push({
        key: item.department.toLocaleLowerCase().replaceAll(' ', '-'),
        name: item.department,
        startIndex: itemIndex,
        count: 1,
      });
    }
    return groups;
  },
  [],
);
