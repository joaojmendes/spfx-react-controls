import React from 'react';
import { Button, Switch, tokens } from '@fluentui/react-components';
import {
  CheckboxVisibility,
  DetailsList,
  DetailsListLayoutMode,
  SelectionMode,
  Stack,
  TypographyControl,
  type DetailsListKey,
} from '@spteck/spfx-react-controls';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import { sampleData, type SampleRow } from '../../data/dataShowcaseData';
import detailsListConfigurationSource from './DetailsListConfigurationShowcase.tsx.raw';
import { detailsListFrameStyle, sampleDetailsColumns } from './detailsListShowcaseShared';

interface Choice<TValue extends number> {
  label: string;
  value: TValue;
}

interface ChoiceGroupProps<TValue extends number> {
  label: string;
  options: readonly Choice<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
}

const ChoiceGroup = <TValue extends number,>({
  label,
  options,
  value,
  onChange,
}: ChoiceGroupProps<TValue>): React.ReactElement => (
  <Stack direction="vertical" gap="xs">
    <TypographyControl fontSize="xs" fontWeight="semibold">
      {label}
    </TypographyControl>
    <Stack direction="horizontal" gap="xs" wrap>
      {options.map((option) => (
        <Button
          key={option.value}
          size="small"
          appearance={value === option.value ? 'primary' : 'outline'}
          onClick={() => onChange(option.value)}
        >
          <TypographyControl>{option.label}</TypographyControl>
        </Button>
      ))}
    </Stack>
  </Stack>
);

const selectionOptions: readonly Choice<SelectionMode>[] = [
  { label: 'None', value: SelectionMode.none },
  { label: 'Single', value: SelectionMode.single },
  { label: 'Multiple', value: SelectionMode.multiple },
];

const checkboxOptions: readonly Choice<CheckboxVisibility>[] = [
  { label: 'On hover', value: CheckboxVisibility.onHover },
  { label: 'Always', value: CheckboxVisibility.always },
  { label: 'Hidden', value: CheckboxVisibility.hidden },
];

const layoutOptions: readonly Choice<DetailsListLayoutMode>[] = [
  { label: 'Justified', value: DetailsListLayoutMode.justified },
  { label: 'Fixed columns', value: DetailsListLayoutMode.fixedColumns },
];

export const DetailsListConfigurationShowcase: React.FC = () => {
  const [selectionMode, setSelectionMode] = React.useState(SelectionMode.multiple);
  const [checkboxVisibility, setCheckboxVisibility] = React.useState(CheckboxVisibility.onHover);
  const [layoutMode, setLayoutMode] = React.useState(DetailsListLayoutMode.justified);
  const [selectedKeys, setSelectedKeys] = React.useState<Set<DetailsListKey>>(new Set([1, 2]));
  const [compact, setCompact] = React.useState(false);
  const [showHeader, setShowHeader] = React.useState(true);
  const [customRowHeight, setCustomRowHeight] = React.useState(false);
  const [virtualize, setVirtualize] = React.useState(false);
  const [selectOnFocus, setSelectOnFocus] = React.useState(false);
  const [preserveSelection, setPreserveSelection] = React.useState(false);
  const [activeEmployee, setActiveEmployee] = React.useState('None');
  const [selectionSetKey, setSelectionSetKey] = React.useState('employees-v1');
  const [uncontrolledSummary, setUncontrolledSummary] = React.useState('Alice Johnson, Bob Smith');

  const changeSelectionMode = (nextMode: SelectionMode): void => {
    setSelectionMode(nextMode);
    setSelectedKeys((currentKeys) => {
      if (nextMode === SelectionMode.none) {
        return new Set();
      }
      if (nextMode === SelectionMode.single) {
        const firstKey = currentKeys.values().next().value as DetailsListKey | undefined;
        return firstKey === undefined ? new Set() : new Set([firstKey]);
      }
      return currentKeys;
    });
  };

  return (
    <>
      <ShowcaseSection
        title="DetailsList Configuration Playground"
        description="Exercise layout, density, header, selection, checkbox, focus, and virtualization configurations against one real employee directory."
        code={detailsListConfigurationSource}
      >
        <Stack direction="vertical" gap="l" width="100%" data-showcase="details-list-configuration">
          <Stack direction="horizontal" gap="l" wrap width="100%">
            <ChoiceGroup
              label="Selection mode"
              options={selectionOptions}
              value={selectionMode}
              onChange={changeSelectionMode}
            />
            <ChoiceGroup
              label="Checkbox visibility"
              options={checkboxOptions}
              value={checkboxVisibility}
              onChange={setCheckboxVisibility}
            />
            <ChoiceGroup
              label="Column layout"
              options={layoutOptions}
              value={layoutMode}
              onChange={setLayoutMode}
            />
          </Stack>
          <Stack direction="horizontal" gap="l" wrap width="100%">
            <Switch
              checked={compact}
              label={<TypographyControl>Compact rows</TypographyControl>}
              onChange={(_, data) => setCompact(data.checked)}
            />
            <Switch
              checked={showHeader}
              label={<TypographyControl>Show header</TypographyControl>}
              onChange={(_, data) => setShowHeader(data.checked)}
            />
            <Switch
              checked={customRowHeight}
              label={<TypographyControl>52px row height</TypographyControl>}
              onChange={(_, data) => setCustomRowHeight(data.checked)}
            />
            <Switch
              checked={virtualize}
              label={<TypographyControl>Force virtualization</TypographyControl>}
              onChange={(_, data) => setVirtualize(data.checked)}
            />
            <Switch
              checked={selectOnFocus}
              label={<TypographyControl>Select on focus</TypographyControl>}
              onChange={(_, data) => setSelectOnFocus(data.checked)}
            />
            <Switch
              checked={preserveSelection}
              label={<TypographyControl>Preserve empty-click selection</TypographyControl>}
              onChange={(_, data) => setPreserveSelection(data.checked)}
            />
          </Stack>
          <TypographyControl color={tokens.colorNeutralForeground2}>
            Selected: {selectedKeys.size} · Active employee: {activeEmployee}
          </TypographyControl>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 10)}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              height={360}
              compact={compact}
              rowHeight={customRowHeight ? 52 : undefined}
              layoutMode={layoutMode}
              isHeaderVisible={showHeader}
              selectionMode={selectionMode}
              checkboxVisibility={checkboxVisibility}
              selectedKeys={selectedKeys}
              disabledItemKeys={[3]}
              selectionPreservedOnEmptyClick={preserveSelection}
              isSelectedOnFocus={selectOnFocus}
              onSelectionChanged={({ selectedKeys: nextKeys }) => setSelectedKeys(new Set(nextKeys))}
              onActiveItemChanged={(item) => setActiveEmployee(item.name)}
              enableVirtualization={virtualize}
              onShouldVirtualize={() => virtualize}
              overscanCount={2}
              initialFocusedIndex={1}
              ariaLabelForGrid="Configurable employee directory"
              ariaLabelForListHeader="Employee fields"
              ariaLabelForSelectAllCheckbox="Select every enabled employee"
              ariaLabelForSelectionColumn="Employee selection"
              getRowAriaLabel={(item) => `${item.name}, ${item.role}, ${item.status}`}
            />
          </Stack>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="DetailsList Selection Lifecycle"
        description="Uncontrolled default selection, disabled records, and setKey-driven resets for data-set changes."
        code={detailsListConfigurationSource}
      >
        <Stack direction="vertical" gap="m" width="100%" data-showcase="details-list-selection-lifecycle">
          <Stack direction="horizontal" alignItems="center" justifyContent="space-between" gap="m" wrap>
            <TypographyControl color={tokens.colorNeutralForeground2}>
              Selected employees: {uncontrolledSummary || 'None'} · Carol is disabled
            </TypographyControl>
            <Button
              appearance="outline"
              onClick={() => setSelectionSetKey((currentKey) => `${currentKey}-reset`)}
            >
              <TypographyControl>Reset default selection</TypographyControl>
            </Button>
          </Stack>
          <Stack width="100%" style={detailsListFrameStyle}>
            <DetailsList<SampleRow>
              items={sampleData.slice(0, 8)}
              columns={sampleDetailsColumns}
              getKey={(item) => item.id}
              setKey={selectionSetKey}
              height={320}
              defaultSelectedKeys={[1, 2]}
              disabledItemKeys={[3]}
              selectionMode={SelectionMode.multiple}
              checkboxVisibility={CheckboxVisibility.always}
              onSelectionChanged={({ selectedItems }) =>
                setUncontrolledSummary(selectedItems.map((item) => item.name).join(', '))
              }
              ariaLabelForGrid="Employee selection lifecycle"
            />
          </Stack>
        </Stack>
      </ShowcaseSection>
    </>
  );
};
