// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuImagePicker.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuImagePicker -> SiteMegaMenuImagePicker.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
// - SPFilePicker resolved from the sibling component of this library.
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { SPFilePicker } from '../../SPFilePicker';
import type { ISPFilePickerEntry, ISPFilePickerItem } from '../../SPFilePicker';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { getPickedImageUrl } from '../utils/workspaceMenuManagerUtils';
import { resolveSafeWorkspaceMenuImageSource } from '../utils/workspaceMenuUrlValidation';
import type { IWorkspaceMenuImagePickerProps } from '../models/IWorkspaceMenuImagePickerProps';

const IMAGE_FILE_TYPES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function getSiteAssetsLibraryPath(serverRelativeUrl: string | undefined): string {
  const webPath = trimTrailingSlash(serverRelativeUrl || '/');
  return `${webPath === '' ? '' : webPath}/SiteAssets`;
}

function getImagePickerEntry(serverRelativeUrl: string | undefined): ISPFilePickerEntry {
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

export const SiteMegaMenuImagePicker: React.FC<IWorkspaceMenuImagePickerProps> = ({
  spfxContext,
  locale,
  onPicked,
}) => {
  const strings = useSiteMegaMenuStrings();

  const handlePicked = React.useCallback(
    (items: ISPFilePickerItem[]): void => {
      const item = items[0];
      const url = resolveSafeWorkspaceMenuImageSource(item ? getPickedImageUrl(item) : '');
      if (item && url) onPicked({ url, name: item.name });
    },
    [onPicked],
  );

  const trigger = (
    <Button
      appearance="secondary"
      size="small"
      disabled={!spfxContext}
      icon={<Icon icon="fluent:image-search-20-regular" width={18} height={18} />}
    >
      {strings.WorkspaceMenuSelectImageLabel}
    </Button>
  );

  if (!spfxContext) return trigger;

  const serverRelativeUrl = spfxContext.pageContext.web.serverRelativeUrl || '/';

  return (
    <SPFilePicker
      baseUrl={spfxContext.pageContext.web.absoluteUrl}
      entry={getImagePickerEntry(serverRelativeUrl)}
      fileTypes={IMAGE_FILE_TYPES}
      locale={locale}
      selectionMode="single"
      itemsMode="files"
      onPicked={handlePicked}
      trigger={trigger}
      buttonText={strings.WorkspaceMenuSelectImageLabel}
      dialogTitle={strings.WorkspaceMenuSelectImageDialogTitle}
    />
  );
};

SiteMegaMenuImagePicker.displayName = 'SiteMegaMenuImagePicker';