// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuSectionMediaField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuSectionMediaField -> SiteMegaMenuSectionMediaField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { Button, Radio, RadioGroup, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, getIconLabel } from '../../IconPicker';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { WorkspaceMenuLinkImageSize } from '../models/WorkspaceMenuLinkImageSize';
import type { IWorkspaceMenuSectionMediaFieldProps } from '../models/IWorkspaceMenuSectionMediaFieldProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { resolveSafeWorkspaceMenuImageSource } from '../utils/workspaceMenuUrlValidation';
import { DEFAULT_WORKSPACE_MENU_ITEM_IMAGE } from '../workspaceMenuAssets';
import { SiteMegaMenuImagePicker } from './SiteMegaMenuImagePicker';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

type WorkspaceMenuMediaMode = 'icon' | 'image';

const DEFAULT_IMAGE_SIZE: WorkspaceMenuLinkImageSize = 'medium';
const IMAGE_SIZE_OPTIONS: WorkspaceMenuLinkImageSize[] = ['small', 'medium', 'large'];
const IMAGE_PREVIEW_SIZE = 72;

const isMediaMode = (value: string): value is WorkspaceMenuMediaMode =>
  value === 'icon' || value === 'image';

const isImageSize = (value: string): value is WorkspaceMenuLinkImageSize =>
  value === 'small' || value === 'medium' || value === 'large';

export const SiteMegaMenuSectionMediaField: React.FC<IWorkspaceMenuSectionMediaFieldProps> = ({
  icon,
  image,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [mode, setMode] = React.useState<WorkspaceMenuMediaMode>(image?.url ? 'image' : 'icon');
  const selectedIcon = icon || 'fluent:apps-20-regular';
  const selectedImageSize = image?.size ?? DEFAULT_IMAGE_SIZE;
  const imageUrl = resolveSafeWorkspaceMenuImageSource(image?.url) || DEFAULT_WORKSPACE_MENU_ITEM_IMAGE;

  const getImageSizeLabel = React.useCallback((size: WorkspaceMenuLinkImageSize): string => {
    switch (size) {
      case 'small':
        return strings.WorkspaceMenuImageSizeSmallLabel;
      case 'large':
        return strings.WorkspaceMenuImageSizeLargeLabel;
      case 'medium':
      default:
        return strings.WorkspaceMenuImageSizeMediumLabel;
    }
  }, [strings]);

  React.useEffect(() => {
    setMode(image?.url ? 'image' : 'icon');
  }, [image?.url]);

  const handleModeChange = React.useCallback(
    (_event: React.FormEvent<HTMLDivElement>, data: { value: string }): void => {
      if (!isMediaMode(data.value)) return;
      setMode(data.value);
      if (data.value === 'icon') onChange({ image: undefined });
    },
    [onChange],
  );

  const handleIconSelect = React.useCallback(
    (nextIcon: string): void => {
      setMode('icon');
      onChange({ icon: nextIcon, image: undefined });
    },
    [onChange],
  );

  const handleImagePicked = React.useCallback(
    (pickedImage: { url: string; name?: string }): void => {
      setMode('image');
      onChange({
        icon: undefined,
        image: {
          url: pickedImage.url,
          name: pickedImage.name,
          altText: image?.altText,
          size: image?.size ?? DEFAULT_IMAGE_SIZE,
        },
      });
    },
    [image?.altText, image?.size, onChange],
  );

  const handleImageSizeChange = React.useCallback(
    (_event: React.FormEvent<HTMLDivElement>, data: { value: string }): void => {
      if (!image || !isImageSize(data.value)) return;
      onChange({ image: { ...image, size: data.value } });
    },
    [image, onChange],
  );

  const handleAltTextChange = React.useCallback(
    (value: string | number): void => {
      if (!image) return;
      onChange({ image: { ...image, altText: String(value) } });
    },
    [image, onChange],
  );

  const handleRemoveImage = React.useCallback((): void => {
    onChange({ image: undefined });
  }, [onChange]);

  return (
    <StackV2 direction="vertical" gap="m">
      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuMediaLabel} icon={WORKSPACE_MENU_FIELD_ICONS.image} />
        <RadioGroup layout="horizontal" value={mode} onChange={handleModeChange}>
          <Radio value="icon" label={strings.WorkspaceMenuIconLabel} />
          <Radio value="image" label={strings.WorkspaceMenuImageLabel} />
        </RadioGroup>
      </StackV2>

      {mode === 'icon' && (
        <StackV2 direction="vertical" gap="xs">
          <IconPicker
            trigger={
              <Button appearance="outline" size="small" className={styles.iconPickerTrigger} icon={<Icon icon={selectedIcon} width={18} height={18} />}>
                {icon ? getIconLabel(icon) : strings.WorkspaceMenuSelectIconLabel}
              </Button>
            }
            defaultCollection="fluent"
            positioning="below-start"
            popoverWidth={380}
            maxGridHeight={320}
            onIconSelect={handleIconSelect}
          />
          {icon && (
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} truncate>
              {icon}
            </TypographyControl>
          )}
        </StackV2>
      )}

      {mode === 'image' && (
        <StackV2 direction="vertical" gap="m">
          <StackV2 direction="horizontal" gap="m" alignItems="center" wrap>
            <img
              alt=""
              className={styles.mediaImagePreview}
              loading="lazy"
              src={imageUrl}
              onError={(event) => {
                const imageElement = event.currentTarget;
                if (imageElement.dataset.fallbackApplied === 'true') return;
                imageElement.dataset.fallbackApplied = 'true';
                imageElement.src = DEFAULT_WORKSPACE_MENU_ITEM_IMAGE;
              }}
              style={{
                width: IMAGE_PREVIEW_SIZE,
                height: IMAGE_PREVIEW_SIZE,
              }}
            />
            <StackV2 direction="horizontal" gap="s" alignItems="center" wrap>
              <SiteMegaMenuImagePicker spfxContext={spfxContext} locale={locale} onPicked={handleImagePicked} />
              {image?.url && (
                <Button appearance="subtle" size="small" icon={<Icon icon="fluent:delete-16-regular" width={16} height={16} />} onClick={handleRemoveImage}>
                  {strings.WorkspaceMenuRemoveImageLabel}
                </Button>
              )}
            </StackV2>
          </StackV2>

          {image?.url && (
            <>
              <InputField
                size="small"
                label={<RenderLabel label={strings.WorkspaceMenuImageAltTextLabel} icon={WORKSPACE_MENU_FIELD_ICONS.image} />}
                value={image.altText ?? ''}
                onChange={handleAltTextChange}
              />

              <StackV2 direction="vertical" gap="xs">
                <RenderLabel label={strings.WorkspaceMenuImageSizeLabel} icon={WORKSPACE_MENU_FIELD_ICONS.priority} />
                <RadioGroup layout="horizontal" value={selectedImageSize} onChange={handleImageSizeChange}>
                  {IMAGE_SIZE_OPTIONS.map((size) => (
                    <Radio key={size} value={size} label={getImageSizeLabel(size)} />
                  ))}
                </RadioGroup>
              </StackV2>

              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} truncate>
                {image.name || image.url}
              </TypographyControl>
            </>
          )}
        </StackV2>
      )}
    </StackV2>
  );
};

SiteMegaMenuSectionMediaField.displayName = 'SiteMegaMenuSectionMediaField';