import React from 'react';
import {
  Avatar,
  Badge,
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  tokens,
} from '@fluentui/react-components';
import {
  ArrowSync16Regular,
  Mail16Regular,
  Open16Regular,
} from '@fluentui/react-icons';
import {
  CheckboxVisibility,
  ColumnActionsMode,
  DetailsList,
  DetailsListLayoutMode,
  SelectionMode,
  Stack,
  TypographyControl,
  type IColumn,
} from '@spteck/spfx-react-controls';

import { detailsListProps } from '../../data/componentProps';
import {
  sampleData,
  wideSampleData,
  type SampleRow,
  type WideSampleRow,
} from '../../data/dataShowcaseData';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import detailsListCoreSource from './DetailsListCoreShowcase.tsx.raw';
import {
  detailsListFrameStyle,
  groupedDetailsGroups,
  groupedDetailsItems,
  sampleDetailsColumns,
} from './detailsListShowcaseShared';

const DETAILS_LIST_PAGE_SIZE = 20;
const DETAILS_LIST_HEIGHT = 420;

export const DetailsListCoreShowcase: React.FC = () => {
  const [itemCount, setItemCount] = React.useState(DETAILS_LIST_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [selectedCount, setSelectedCount] = React.useState(0);
  const [showShimmer, setShowShimmer] = React.useState(true);
  const [singleSelectedItem, setSingleSelectedItem] = React.useState<SampleRow | null>(null);
  const [contextMenuItem, setContextMenuItem] = React.useState<SampleRow | null>(null);
  const [contextMenuAction, setContextMenuAction] = React.useState('Right-click a row for actions');
  const [sort, setSort] = React.useState<{
    key: keyof WideSampleRow;
    descending: boolean;
  }>({ key: 'employee', descending: false });

  const handleSort = React.useCallback((key: keyof WideSampleRow): void => {
    setSort((currentSort) => ({
      key,
      descending: currentSort.key === key ? !currentSort.descending : false,
    }));
  }, []);

  const sortedRows = React.useMemo(() => {
    const direction = sort.descending ? -1 : 1;
    return [...wideSampleData].sort((left, right) => {
      const leftValue = left[sort.key];
      const rightValue = right[sort.key];
      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return (leftValue - rightValue) * direction;
      }
      return String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true }) * direction;
    });
  }, [sort]);

  const items = sortedRows.slice(0, itemCount);

  const columns = React.useMemo<readonly IColumn<WideSampleRow>[]>(
    () => [
      {
        key: 'id',
        name: 'ID',
        fieldName: 'id',
        minWidth: 64,
        maxWidth: 96,
        isResizable: true,
        isSorted: sort.key === 'id',
        isSortedDescending: sort.key === 'id' && sort.descending,
        onColumnClick: () => handleSort('id'),
      },
      {
        key: 'employee',
        name: 'Employee',
        fieldName: 'employee',
        minWidth: 190,
        maxWidth: 280,
        flexGrow: 2,
        isResizable: true,
        isRowHeader: true,
        isSorted: sort.key === 'employee',
        isSortedDescending: sort.key === 'employee' && sort.descending,
        onColumnClick: () => handleSort('employee'),
        onRender: (item) => (
          <Stack direction="horizontal" alignItems="center" gap="s" width="100%">
            <Avatar name={item.employee} size={24} color="colorful" />
            <TypographyControl truncate>{item.employee}</TypographyControl>
          </Stack>
        ),
      },
      {
        key: 'department',
        name: 'Department',
        fieldName: 'department',
        minWidth: 160,
        maxWidth: 240,
        flexGrow: 1,
        isResizable: true,
        isSorted: sort.key === 'department',
        isSortedDescending: sort.key === 'department' && sort.descending,
        onColumnClick: () => handleSort('department'),
      },
      { key: 'role', name: 'Role', fieldName: 'role', minWidth: 160, maxWidth: 240, isResizable: true },
      { key: 'region', name: 'Region', fieldName: 'region', minWidth: 150, maxWidth: 220, isResizable: true },
      { key: 'city', name: 'City', fieldName: 'city', minWidth: 140, maxWidth: 200, isResizable: true },
      { key: 'manager', name: 'Manager', fieldName: 'manager', minWidth: 170, maxWidth: 240, isResizable: true },
      { key: 'project', name: 'Project', fieldName: 'project', minWidth: 130, maxWidth: 190, isResizable: true },
      {
        key: 'status',
        name: 'Status',
        fieldName: 'status',
        minWidth: 140,
        maxWidth: 190,
        isResizable: true,
        isFiltered: true,
        columnActionsMode: ColumnActionsMode.hasDropdown,
        onRender: (item) => (
          <Badge appearance="tint" color={item.status === 'Active' ? 'success' : 'informative'}>
            {item.status}
          </Badge>
        ),
      },
      { key: 'startDate', name: 'Start Date', fieldName: 'startDate', minWidth: 130, maxWidth: 180, isResizable: true },
      { key: 'allocation', name: 'Allocation', fieldName: 'allocation', minWidth: 120, maxWidth: 170, isResizable: true },
      { key: 'email', name: 'Email', fieldName: 'email', minWidth: 230, maxWidth: 340, isResizable: true },
    ],
    [handleSort, sort],
  );

  const loadMore = React.useCallback((): Promise<void> => {
    setIsLoadingMore(true);
    return new Promise((resolve) => {
      window.setTimeout(() => {
        setItemCount((currentCount) =>
          Math.min(currentCount + DETAILS_LIST_PAGE_SIZE, wideSampleData.length),
        );
        setIsLoadingMore(false);
        resolve();
      }, 450);
    });
  }, []);

  return (
    <>
      <ShowcaseSection
        title="DetailsList Infinite Scroll"
        description="Virtual rows load the next employee page near the scroll boundary while preserving selection, sorting, column resize and reorder, keyboard navigation, and synchronized horizontal scrolling."
        properties={detailsListProps}
        code={detailsListCoreSource}
      >
        <Stack gap="s" width="100%" data-showcase="details-list-infinite-scroll">
          <TypographyControl color={tokens.colorNeutralForeground2}>
            {selectedCount} selected · {items.length} of {wideSampleData.length} loaded
          </TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<WideSampleRow>
              items={items}
              columns={columns}
              getKey={(item) => item.id}
              height={DETAILS_LIST_HEIGHT}
              layoutMode={DetailsListLayoutMode.fixedColumns}
              selectionMode={SelectionMode.multiple}
              checkboxVisibility={CheckboxVisibility.onHover}
              onSelectionChanged={({ selectedItems }) => setSelectedCount(selectedItems.length)}
              columnReorderOptions={{}}
              enableVirtualization
              enableInfiniteScroll
              infiniteScrollThreshold={120}
              hasNextPage={items.length < wideSampleData.length}
              isLoadingMore={isLoadingMore}
              onLoadMore={loadMore}
              loadingMoreMessage={
                <TypographyControl>Loading the next employee page</TypographyControl>
              }
              ariaLabelForGrid="Employee details"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Shimmer"
        description="Row-shaped Fluent v9 placeholders preserve the measured column layout while data is loading."
        code={detailsListCoreSource}
      >
        <Stack gap="s" width="100%">
          <Button
            appearance="subtle"
            icon={<ArrowSync16Regular />}
            onClick={() => setShowShimmer((current) => !current)}
          >
            <TypographyControl>{showShimmer ? 'Show loaded rows' : 'Show shimmer'}</TypographyControl>
          </Button>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 6)}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              height={280}
              enableShimmer={showShimmer}
              shimmerLines={5}
              ariaLabelForShimmer="Loading employee details"
              ariaLabelForGrid="Loaded employee details"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Grouped DetailsList with Context Menu"
        description="Contiguous groups collapse independently. Right-click a row to open a Fluent Menu at the pointer."
        code={detailsListCoreSource}
      >
        <Stack gap="s" width="100%">
          <TypographyControl color={tokens.colorNeutralForeground2}>
            {contextMenuAction}
          </TypographyControl>
          <Menu
            openOnContext
            onOpenChange={(_, data) => {
              if (!data.open) setContextMenuItem(null);
            }}
          >
            <MenuTrigger disableButtonEnhancement>
              <Stack width="100%" style={detailsListFrameStyle}>
                <DetailsList<SampleRow>
                  items={groupedDetailsItems}
                  columns={sampleDetailsColumns}
                  groups={groupedDetailsGroups}
                  getKey={(item) => item.id}
                  height={360}
                  compact
                  selectionMode={SelectionMode.multiple}
                  checkboxVisibility={CheckboxVisibility.onHover}
                  onItemContextMenu={(item) => {
                    setContextMenuItem(item);
                    return true;
                  }}
                  onColumnHeaderContextMenu={(_, event) => event.stopPropagation()}
                  groupHeaderHeight={44}
                  onToggleGroup={(group, isCollapsed) =>
                    setContextMenuAction(`${group.name} ${isCollapsed ? 'collapsed' : 'expanded'}`)
                  }
                  onRenderGroupHeader={(props, defaultRender) => defaultRender(props)}
                  ariaLabelForGrid="Employees grouped by department"
                />
              </Stack>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem
                  icon={<Open16Regular />}
                  onClick={() =>
                    setContextMenuAction(`Opened ${contextMenuItem?.name ?? 'employee'} profile`)
                  }
                >
                  <TypographyControl>Open profile</TypographyControl>
                </MenuItem>
                <MenuItem
                  icon={<Mail16Regular />}
                  onClick={() =>
                    setContextMenuAction(`Started a message to ${contextMenuItem?.name ?? 'employee'}`)
                  }
                >
                  <TypographyControl>Send message</TypographyControl>
                </MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Single Selection"
        description="Single mode maintains at most one selected key and keeps the row keyboard-selectable."
        code={detailsListCoreSource}
      >
        <Stack gap="s" width="100%">
          <TypographyControl color={tokens.colorNeutralForeground2}>
            {singleSelectedItem ? `Selected: ${singleSelectedItem.name}` : 'No employee selected'}
          </TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 8)}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              height={300}
              compact
              selectionMode={SelectionMode.single}
              checkboxVisibility={CheckboxVisibility.always}
              onSelectionChanged={({ selectedItems }) =>
                setSingleSelectedItem(selectedItems[0] ?? null)
              }
              ariaLabelForGrid="Choose one employee"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>
    </>
  );
};
