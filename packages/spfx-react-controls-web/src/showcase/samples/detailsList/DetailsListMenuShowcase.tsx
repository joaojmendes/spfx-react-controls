import React from 'react';
import {
  Avatar,
  Button,
  CardHeader,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  tokens,
} from '@fluentui/react-components';
import { Mail16Regular, MoreVerticalRegular, Open16Regular } from '@fluentui/react-icons';
import {
  CheckboxVisibility,
  DetailsList,
  SelectionMode,
  Stack,
  TypographyControl,
  type IColumn,
} from '@spteck/spfx-react-controls';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import { sampleData, type SampleRow } from '../../data/dataShowcaseData';
import detailsListMenuSource from './DetailsListMenuShowcase.tsx.raw';
import { detailsListFrameStyle, sampleDetailsColumns } from './detailsListShowcaseShared';

export const DetailsListMenuShowcase: React.FC = () => {
  const [contextItem, setContextItem] = React.useState<SampleRow | null>(null);
  const [lastAction, setLastAction] = React.useState('Right-click an employee row');

  const runAction = React.useCallback((action: string, item: SampleRow | null): void => {
    setLastAction(`${action}: ${item?.name ?? 'No employee'}`);
  }, []);

  const renderMenuItems = React.useCallback(
    (item: SampleRow | null): React.ReactElement => (
      <MenuList>
        <MenuItem icon={<Open16Regular />} onClick={() => runAction('Opened profile', item)}>
          <TypographyControl>Open profile</TypographyControl>
        </MenuItem>
        <MenuItem icon={<Mail16Regular />} onClick={() => runAction('Started message', item)}>
          <TypographyControl>Send message</TypographyControl>
        </MenuItem>
      </MenuList>
    ),
    [runAction],
  );

  const columns = React.useMemo<readonly IColumn<SampleRow>[]>(
    () => [
      {
        key: 'employee',
        name: 'Employee',
        minWidth: 360,
        maxWidth: 640,
        flexGrow: 1,
        isRowHeader: true,
        onRender: (item) => (
          <CardHeader
            image={<Avatar name={item.name} size={32} color="colorful" />}
            header={
              <TypographyControl fontWeight="semibold" truncate>
                {item.name}
              </TypographyControl>
            }
            description={
              <TypographyControl color={tokens.colorNeutralForeground3} truncate>
                {item.role} · {item.department}
              </TypographyControl>
            }
            action={
              <Menu>
                <MenuTrigger disableButtonEnhancement>
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={<MoreVerticalRegular />}
                    aria-label={`Actions for ${item.name}`}
                    onClick={() => setContextItem(item)}
                  />
                </MenuTrigger>
                <MenuPopover>{renderMenuItems(item)}</MenuPopover>
              </Menu>
            }
          />
        ),
      },
      sampleDetailsColumns[3],
    ],
    [renderMenuItems],
  );

  return (
    <ShowcaseSection
      title="DetailsList Item Context Menu"
      description="A dedicated row context menu for the common open-profile and message actions. Header context events are isolated from row actions."
      code={detailsListMenuSource}
    >
      <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-item-context-menu">
        <TypographyControl color={tokens.colorNeutralForeground2}>{lastAction}</TypographyControl>
        <Menu
          openOnContext
          onOpenChange={(_, data) => {
            if (!data.open) {
              setContextItem(null);
            }
          }}
        >
          <MenuTrigger disableButtonEnhancement>
            <Stack width="100%" style={detailsListFrameStyle}>
              <DetailsList<SampleRow>
                items={sampleData.slice(0, 10)}
                columns={columns}
                getKey={(item) => item.id}
                height={360}
                rowHeight={64}
                selectionMode={SelectionMode.single}
                checkboxVisibility={CheckboxVisibility.onHover}
                onItemContextMenu={(item) => {
                  setContextItem(item);
                  return true;
                }}
                onColumnHeaderContextMenu={(_, event) => event.stopPropagation()}
                ariaLabelForGrid="Employee row context menu"
              />
            </Stack>
          </MenuTrigger>
          <MenuPopover>{renderMenuItems(contextItem)}</MenuPopover>
        </Menu>
      </Stack>
    </ShowcaseSection>
  );
};
