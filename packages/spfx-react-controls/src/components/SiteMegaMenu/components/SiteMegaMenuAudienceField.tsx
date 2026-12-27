// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuAudienceField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuAudienceField -> SiteMegaMenuAudienceField.
// - The legacy `useEntraGroups` hook from @spteck/m365-hooks (package not
//   available to this library) is the narrow local port at
//   ../hooks/useEntraGroups (semantics verified identical).
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
// - ItemPicker resolved from the sibling component of this library.
import * as React from 'react';
import { MessageBar, MessageBarBody, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { useEntraGroups } from '../hooks/useEntraGroups';
import type { IEntraGroup } from '../models/IEntraGroup';
import { ItemPicker } from '../../ItemPicker';
import type { IItemPickerOption } from '../../ItemPicker';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuAudienceFieldProps } from '../models/IWorkspaceMenuAudienceFieldProps';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

const toPickerOption = (group: IEntraGroup): IItemPickerOption => ({
  value: group.id,
  text: group.displayName || group.id,
  secondaryText: group.id,
  media: <Icon icon="fluent:people-team-20-regular" width={20} height={20} />,
});

export const SiteMegaMenuAudienceField: React.FC<IWorkspaceMenuAudienceFieldProps> = ({
  audience,
  spfxContext,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { groups, isLoading, error, searchGroups } = useEntraGroups(spfxContext);
  const options = React.useMemo(() => groups.map(toPickerOption), [groups]);
  const selectedOptions = React.useMemo(
    () => audience?.group ? [toPickerOption(audience.group)] : [],
    [audience?.group],
  );

  const handleSearchChange = React.useCallback((searchValue: string): void => {
    searchGroups(searchValue).catch(() => undefined);
  }, [searchGroups]);

  const handleSelectionChange = React.useCallback((selection: IItemPickerOption[]): void => {
    const selectedGroup = selection[0];
    onChange(selectedGroup ? {
      group: {
        id: selectedGroup.value,
        displayName: selectedGroup.text,
      },
    } : undefined);
  }, [onChange]);

  return (
    <StackV2 gap="xs">
      <RenderLabel label={strings.WorkspaceMenuAudienceTitle} icon={WORKSPACE_MENU_FIELD_ICONS.audience} />
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        {strings.WorkspaceMenuAudienceDescription}
      </TypographyControl>
      <ItemPicker
        options={options}
        selectedOptions={selectedOptions}
        maxSelectedOptions={1}
        width="100%"
        tagMaxWidth="100%"
        placeholder={strings.WorkspaceMenuAudienceSearchPlaceholder}
        noResultsMessage={strings.WorkspaceMenuAudienceNoResultsLabel}
        loadingMessage={strings.WorkspaceMenuAudienceSearchingLabel}
        pagingInfo={{
          hasMore: false,
          isLoading,
          isLoadingMore: false,
        }}
        onSearchChange={handleSearchChange}
        onSelectionChange={handleSelectionChange}
      />
      {error && (
        <MessageBar intent="warning">
          <MessageBarBody>{strings.WorkspaceMenuAudienceSearchError}</MessageBarBody>
        </MessageBar>
      )}
    </StackV2>
  );
};

SiteMegaMenuAudienceField.displayName = 'SiteMegaMenuAudienceField';