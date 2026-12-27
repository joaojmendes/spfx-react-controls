// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceNavigationPicker.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceNavigationPicker -> SiteMegaMenuNavigationPicker.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
// - SPFilePicker resolved from the sibling component of this library.
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { SPFilePicker } from '../../SPFilePicker';
import type { ISPFilePickerEntry, ISPFilePickerItem } from '../../SPFilePicker';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { getPickedUrl } from '../utils/workspaceMenuManagerUtils';
import { resolveSafeWorkspaceMenuNavigationTarget } from '../utils/workspaceMenuUrlValidation';
import type { IWorkspaceNavigationPickerProps } from '../models/IWorkspaceNavigationPickerProps';

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function getSiteAssetsLibraryPath(serverRelativeUrl: string | undefined): string {
  const webPath = trimTrailingSlash(serverRelativeUrl || '/');
  return `${webPath === '' ? '' : webPath}/SiteAssets`;
}

function getNavigationPickerEntry(serverRelativeUrl: string | undefined): ISPFilePickerEntry {
  const webPath = serverRelativeUrl || '/';
  return {
    sharePoint: {
      byPath: {
        web: webPath,
        list: getSiteAssetsLibraryPath(webPath),
        fallbackToRoot: true,
      },
    },
  };
}

export const SiteMegaMenuNavigationPicker: React.FC<IWorkspaceNavigationPickerProps> = ({
  spfxContext,
  locale,
  onPicked,
}) => {
  const strings = useSiteMegaMenuStrings();

  const handlePicked = React.useCallback(
    (items: ISPFilePickerItem[]) => {
      const href = resolveSafeWorkspaceMenuNavigationTarget(items[0] ? getPickedUrl(items[0]) : '');
      if (href) onPicked(href);
    },
    [onPicked],
  );

  const trigger = (
    <Button
      appearance="secondary"
      size="small"
      disabled={!spfxContext}
      icon={<Icon icon="fluent-mdl2:document-search" width={18} height={18} />}
    >
      {strings.WorkspaceMenuSelectNavigationLabel}
    </Button>
  );

  if (!spfxContext) return trigger;

  const serverRelativeUrl = spfxContext.pageContext.web.serverRelativeUrl || '/';

  return (
    <SPFilePicker
      baseUrl={spfxContext.pageContext.web.absoluteUrl}
      entry={getNavigationPickerEntry(serverRelativeUrl)}
      locale={locale}
      selectionMode="single"
      itemsMode="all"
      onPicked={handlePicked}
      trigger={trigger}
      buttonText={strings.WorkspaceMenuSelectNavigationLabel}
      dialogTitle={strings.WorkspaceMenuSelectNavigationDialogTitle}
    />
  );
};

SiteMegaMenuNavigationPicker.displayName = 'SiteMegaMenuNavigationPicker';