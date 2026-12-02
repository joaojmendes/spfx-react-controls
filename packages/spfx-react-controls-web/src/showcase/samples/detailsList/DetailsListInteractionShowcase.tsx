import React from 'react';
import { Badge, Button, tokens } from '@fluentui/react-components';
import { CheckmarkCircleRegular } from '@fluentui/react-icons';
import {
  CheckboxVisibility,
  ColumnActionsMode,
  ColumnDragEndLocation,
  DetailsList,
  SelectionMode,
  Stack,
  TypographyControl,
  type IColumn,
  type IDetailsList,
} from '@spteck/spfx-react-controls';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import { sampleData, type SampleRow } from '../../data/dataShowcaseData';
import detailsListInteractionSource from './DetailsListInteractionShowcase.tsx.raw';
import { detailsListFrameStyle, sampleDetailsColumns } from './detailsListShowcaseShared';

const getColumnDragLocation = (location: ColumnDragEndLocation): string =>
  ColumnDragEndLocation[location] ?? 'unknown';

const getColumnPurpose = (data: unknown): string => {
  if (
    typeof data === 'object' &&
    data !== null &&
    'purpose' in data &&
    typeof data.purpose === 'string'
  ) {
    return data.purpose;
  }
  return 'column';
};

export const DetailsListInteractionShowcase: React.FC = () => {
  const listRef = React.useRef<IDetailsList<SampleRow>>(null);
  const [activity, setActivity] = React.useState('Double-click a row or use the controls');
  const [reorderRows, setReorderRows] = React.useState<SampleRow[]>(() => sampleData.slice(0, 8));
  const [dragActivity, setDragActivity] = React.useState('Drag a row to place it before another row');
  const [columnActivity, setColumnActivity] = React.useState('Use a heading, resize handle, or keyboard action');

  const configuredColumns = React.useMemo<readonly IColumn<SampleRow>[]>(
    () => [
      {
        key: 'name',
        name: 'Employee',
        fieldName: 'name',
        minWidth: 180,
        maxWidth: 320,
        currentWidth: 220,
        isRowHeader: true,
        isResizable: true,
        showSortIconWhenUnsorted: true,
        columnActionsMode: ColumnActionsMode.clickable,
        sortableAriaLabel: 'Sort employees by name',
        sortAscendingAriaLabel: 'Employees sorted A to Z',
        sortDescendingAriaLabel: 'Employees sorted Z to A',
        onRenderHeader: () => (
          <TypographyControl fontWeight="semibold" truncate>
            Employee directory
          </TypographyControl>
        ),
        onColumnClick: (_, column) =>
          setColumnActivity(`Clicked ${getColumnPurpose(column.data)}`),
        onColumnContextMenu: (column, event) => {
          event.preventDefault();
          setColumnActivity(`Context action for ${column.name}`);
        },
        onColumnKeyDown: (event, column) =>
          setColumnActivity(`${event.key} pressed on ${column.name}`),
        onColumnResize: (width) => setColumnActivity(`Employee width: ${Math.round(width)}px`),
        data: { purpose: 'employee identity' },
      },
      {
        key: 'role',
        name: 'Assignment',
        minWidth: 180,
        maxWidth: 360,
        targetWidthProportion: 2,
        isMultiline: true,
        isPadded: true,
        onRender: (item) => (
          <TypographyControl wrap>{`${item.role} - ${item.department}`}</TypographyControl>
        ),
      },
      {
        key: 'department',
        name: 'Department',
        fieldName: 'department',
        minWidth: 160,
        maxWidth: 280,
        flexGrow: 1,
        isFiltered: true,
        filterAriaLabel: 'Department filter is active',
        columnActionsMode: ColumnActionsMode.hasDropdown,
      },
      {
        key: 'status',
        name: 'Status',
        fieldName: 'status',
        minWidth: 80,
        maxWidth: 120,
        isIconOnly: true,
        icon: <CheckmarkCircleRegular />,
        ariaLabel: 'Employment status',
        columnActionsMode: ColumnActionsMode.disabled,
        headerClassName: 'details-list-status-header',
        className: 'details-list-status-cell',
        onRender: (item) => (
          <Badge appearance="tint" color={item.status === 'Active' ? 'success' : 'warning'}>
            {item.status}
          </Badge>
        ),
      },
    ],
    [],
  );

  const reorderBefore = (draggedItem: SampleRow, targetItem: SampleRow): void => {
    setReorderRows((currentRows) => {
      const nextRows = currentRows.filter((item) => item.id !== draggedItem.id);
      const targetIndex = nextRows.findIndex((item) => item.id === targetItem.id);
      nextRows.splice(targetIndex < 0 ? nextRows.length : targetIndex, 0, draggedItem);
      return nextRows;
    });
    setDragActivity(`Moved ${draggedItem.name} before ${targetItem.name}`);
  };

  return (
    <>
      <ShowcaseSection
        title="DetailsList Commands and Keyboard Interaction"
        description="Imperative focus, scrolling, selection, column updates, row invocation, active-item tracking, and column event callbacks."
        code={detailsListInteractionSource}
      >
        <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-imperative">
          <Stack direction="horizontal" gap="s" wrap>
            <Button size="small" appearance="outline" onClick={() => listRef.current?.focusIndex(5, 'center')}>
              <TypographyControl>Focus employee 6</TypographyControl>
            </Button>
            <Button size="small" appearance="outline" onClick={() => listRef.current?.scrollToIndex(9, 'center')}>
              <TypographyControl>Center employee 10</TypographyControl>
            </Button>
            <Button size="small" appearance="outline" onClick={() => listRef.current?.setSelectedKeys([2, 4])}>
              <TypographyControl>Select Bob and David</TypographyControl>
            </Button>
            <Button
              size="small"
              appearance="outline"
              onClick={() => listRef.current?.updateColumn(sampleDetailsColumns[1], { width: 240 })}
            >
              <TypographyControl>Widen role</TypographyControl>
            </Button>
            <Button
              size="small"
              appearance="outline"
              onClick={() => listRef.current?.updateColumn(sampleDetailsColumns[3], { newColumnIndex: 1 })}
            >
              <TypographyControl>Move status second</TypographyControl>
            </Button>
            <Button
              size="small"
              appearance="outline"
              onClick={() => {
                listRef.current?.forceUpdate();
                setActivity('Forced a DetailsList render');
              }}
            >
              <TypographyControl>Force render</TypographyControl>
            </Button>
            <Button
              size="small"
              appearance="outline"
              onClick={() => {
                const selectedCount = listRef.current?.getSelectedItems().length ?? 0;
                const firstVisible = listRef.current?.getStartItemIndexInView() ?? 0;
                setActivity(`${selectedCount} selected · first visible row ${firstVisible + 1}`);
              }}
            >
              <TypographyControl>Read list state</TypographyControl>
            </Button>
          </Stack>
          <TypographyControl color={tokens.colorNeutralForeground2}>{activity}</TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              componentRef={listRef}
              items={sampleData.slice(0, 12)}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              height={360}
              initialFocusedIndex={1}
              selectionMode={SelectionMode.multiple}
              checkboxVisibility={CheckboxVisibility.always}
              onActiveItemChanged={(item) => setActivity(`Focused ${item.name}`)}
              onItemInvoked={(item) => setActivity(`Invoked ${item.name}`)}
              onColumnHeaderClick={(_, column) => setActivity(`Clicked ${column.name} header`)}
              onColumnHeaderContextMenu={(column, event) => {
                event.preventDefault();
                setActivity(`Opened ${column.name} header context action`);
              }}
              onColumnResize={(column, width) =>
                setActivity(`Resized ${column.name} to ${Math.round(width)}px`)
              }
              columnReorderOptions={{
                frozenColumnCountFromStart: 1,
                onColumnDragStart: (started) => setActivity(started ? 'Reordering a column' : 'Column drag ended'),
                onColumnDrop: ({ draggedColumn, targetColumn }) =>
                  setActivity(`Moved ${draggedColumn.name} before ${targetColumn.name}`),
                onDragEnd: (location) => setActivity(`Column dropped on ${getColumnDragLocation(location)}`),
              }}
              ariaLabelForGrid="Interactive employee commands"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Row Drag and Drop"
        description="Reorder a staffing queue with canDrag, canDrop, lifecycle callbacks, and a visible drop target. Carol is intentionally fixed."
        code={detailsListInteractionSource}
      >
        <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-row-drag-drop">
          <TypographyControl color={tokens.colorNeutralForeground2}>
            {dragActivity} · Carol cannot be dragged
          </TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={reorderRows}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              height={330}
              compact
              selectionMode={SelectionMode.none}
              checkboxVisibility={CheckboxVisibility.hidden}
              dragDropEvents={{
                canDrag: (item) => item.id !== 3,
                canDrop: (draggedItem, targetItem) => draggedItem.id !== targetItem.id,
                onDragStart: (item) => setDragActivity(`Dragging ${item.name}`),
                onDrop: (draggedItem, targetItem) => reorderBefore(draggedItem, targetItem),
                onDragEnd: (item) => setDragActivity(`Finished dragging ${item.name}`),
              }}
              ariaLabelForGrid="Reorder staffing queue"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Custom Rendering"
        description="Custom item-column and field renderers, header and row render hooks, footer content, style slots, and row accessibility labels."
        code={detailsListInteractionSource}
      >
        <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-custom-rendering">
          <Stack id="details-list-custom-rendering-description">
            <TypographyControl color={tokens.colorNeutralForeground3}>
              Department values use a field override; the footer summarizes the rendered data set.
            </TypographyControl>
          </Stack>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 7)}
              columns={sampleDetailsColumns.map((column) => ({ ...column, onRender: undefined }))}
              getKey={(item) => item.id}
              height={340}
              selectionMode={SelectionMode.none}
              checkboxVisibility={CheckboxVisibility.hidden}
              onRenderItemColumn={(item, _, column) => (
                <TypographyControl truncate>
                  {column.fieldName ? String(item[column.fieldName] ?? '') : ''}
                </TypographyControl>
              )}
              onRenderField={(fieldProps, defaultRender) =>
                defaultRender({
                  ...fieldProps,
                  children:
                    fieldProps.column.key === 'department' ? (
                      <Badge appearance="tint" color="informative">
                        {fieldProps.children}
                      </Badge>
                    ) : (
                      fieldProps.children
                    ),
                })
              }
              onRenderDetailsHeader={(headerProps, defaultRender) => defaultRender(headerProps)}
              onRenderRow={(rowProps, defaultRender) => defaultRender(rowProps)}
              onRenderDetailsFooter={(items) => (
                <Stack
                  direction="horizontal"
                  justifyContent="space-between"
                  alignItems="center"
                  padding="m"
                  style={{ borderTop: `1px solid ${tokens.colorNeutralStroke2}` }}
                >
                  <TypographyControl fontWeight="semibold">Directory summary</TypographyControl>
                  <TypographyControl color={tokens.colorNeutralForeground3}>
                    {items.length} employees shown
                  </TypographyControl>
                </Stack>
              )}
              styles={{ row: { transition: 'background-color 100ms ease' } }}
              getRowAriaLabel={(item) => `${item.name}, ${item.role}, ${item.status}`}
              getRowAriaDescribedBy={() => 'details-list-custom-rendering-description'}
              ariaLabelForGrid="Custom rendered employee directory"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Column Configurations"
        description="Real column variants: explicit and proportional sizing, multiline content, padded cells, custom headings, unsorted sort affordance, active filter, icon-only header, metadata, and local events."
        code={detailsListInteractionSource}
      >
        <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-column-configurations">
          <TypographyControl color={tokens.colorNeutralForeground2}>{columnActivity}</TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 8)}
              columns={configuredColumns}
              getKey={(item) => item.id}
              height={360}
              rowHeight={58}
              selectionMode={SelectionMode.none}
              checkboxVisibility={CheckboxVisibility.hidden}
              onColumnHeaderClick={(_, column) => setColumnActivity(`Shared callback: ${column.name}`)}
              ariaLabelForGrid="Employee column configuration examples"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>
    </>
  );
};
