// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuBrandMediaField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuBrandMediaField -> SiteMegaMenuBrandMediaField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
// - Sibling leaf components resolved inside this folder; the icon branch uses
//   the SM1B.1 ported SiteMegaMenuIconField (byte-identical copy of the source
//   WorkspaceMenuIconField).
import * as React from 'react';
import { Button, Radio, RadioGroup } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { useUtils } from '../hooks/useUtils';
import type { IWorkspaceMenuBrandConfig } from '../models/IWorkspaceMenuBrandConfig';
import type { IWorkspaceMenuBrandMediaFieldProps } from '../models/IWorkspaceMenuBrandMediaFieldProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { SiteMegaMenuIconField } from './SiteMegaMenuIconField';
import { SiteMegaMenuImagePicker } from './SiteMegaMenuImagePicker';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

type WorkspaceMenuBrandMediaMode = 'icon' | 'image';

const IMAGE_PREVIEW_SIZE = 48;

const isBrandMediaMode = (value: string): value is WorkspaceMenuBrandMediaMode =>
  value === 'icon' || value === 'image';

export const SiteMegaMenuBrandMediaField: React.FC<IWorkspaceMenuBrandMediaFieldProps> = ({
  brand,
  defaultImageUrl,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const { brand: brandUtils, urlValidation } = useUtils();
  const [mediaMode, setMediaMode] = React.useState<WorkspaceMenuBrandMediaMode>(
    brand?.image?.url || (!brand?.icon && defaultImageUrl) ? 'image' : 'icon',
  );
  const previewImageUrl = urlValidation.resolveSafeWorkspaceMenuImageSource(
    brand?.image?.url || defaultImageUrl,
  );

  React.useEffect(() => {
    if (brand?.image?.url || (!brand?.icon && defaultImageUrl)) setMediaMode('image');
    else if (brand?.icon) setMediaMode('icon');
  }, [brand?.icon, brand?.image?.url, defaultImageUrl]);

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuBrandConfig>): void => {
      onChange({ ...brand, ...partial });
    },
    [brand, onChange],
  );

  const handleMediaModeChange = React.useCallback(
    (_event: React.FormEvent<HTMLDivElement>, data: { value: string }): void => {
      if (!isBrandMediaMode(data.value)) return;
      setMediaMode(data.value);
      if (data.value === 'icon') {
        update({ icon: brand?.icon ?? brandUtils.DEFAULT_WORKSPACE_MENU_BRAND_ICON, image: undefined });
      } else {
        update({ icon: undefined });
      }
    },
    [brand?.icon, brandUtils, update],
  );

  const handleAltTextChange = React.useCallback(
    (value: string | number): void => {
      if (!brand?.image) return;
      update({ image: { ...brand.image, altText: String(value) } });
    },
    [brand?.image, update],
  );

  return (
    <StackV2 direction="vertical" gap="s">
      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuMediaLabel} icon={WORKSPACE_MENU_FIELD_ICONS.image} />
        <RadioGroup layout="horizontal" value={mediaMode} onChange={handleMediaModeChange}>
          <Radio value="icon" label={strings.WorkspaceMenuIconLabel} />
          <Radio value="image" label={strings.WorkspaceMenuImageLabel} />
        </RadioGroup>
      </StackV2>

      {mediaMode === 'icon' && (
        <SiteMegaMenuIconField
          value={brand?.icon ?? brandUtils.DEFAULT_WORKSPACE_MENU_BRAND_ICON}
          onChange={(icon) => update({ icon, image: undefined })}
        />
      )}

      {mediaMode === 'image' && (
        <StackV2 direction="vertical" gap="s">
          <StackV2 direction="horizontal" gap="s" alignItems="center" wrap>
            {previewImageUrl && (
              <img
                alt=""
                className={styles.mediaImagePreview}
                src={previewImageUrl}
                style={{ width: IMAGE_PREVIEW_SIZE, height: IMAGE_PREVIEW_SIZE }}
              />
            )}
            <StackV2 direction="horizontal" gap="xs" alignItems="center" wrap>
              <SiteMegaMenuImagePicker
                spfxContext={spfxContext}
                locale={locale}
                onPicked={(image) => update({
                  icon: undefined,
                  image: { ...image, altText: brand?.image?.altText },
                })}
              />
              {brand?.image?.url && (
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<Icon icon="fluent:delete-16-regular" width={16} height={16} />}
                  onClick={() => update({ image: undefined })}
                >
                  {strings.WorkspaceMenuRemoveImageLabel}
                </Button>
              )}
            </StackV2>
          </StackV2>
          {brand?.image?.url && (
            <InputField
              size="small"
              label={<RenderLabel label={strings.WorkspaceMenuImageAltTextLabel} icon={WORKSPACE_MENU_FIELD_ICONS.image} />}
              value={brand.image.altText ?? ''}
              onChange={handleAltTextChange}
            />
          )}
        </StackV2>
      )}
    </StackV2>
  );
};

SiteMegaMenuBrandMediaField.displayName = 'SiteMegaMenuBrandMediaField';