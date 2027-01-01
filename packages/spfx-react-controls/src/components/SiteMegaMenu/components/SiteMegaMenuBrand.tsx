// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuBrand.tsx.
// Only imports and the component name changed (WorkspaceMenuBrand ->
// SiteMegaMenuBrand); rendering behavior preserved.
import * as React from 'react';
import { Icon } from '@iconify/react';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { resolveWorkspaceMenuBrand } from '../utils/workspaceMenuBrandResolver';
import { resolveSafeWorkspaceMenuImageSource } from '../utils/workspaceMenuUrlValidation';
import type { IWorkspaceMenuBrandProps } from '../models/IWorkspaceMenuBrandProps';

const BRAND_ICON_SIZE = 24;

export const SiteMegaMenuBrand: React.FC<IWorkspaceMenuBrandProps> = ({
  brand,
  defaultTitle,
  defaultImageUrl,
}) => {
  const { styles } = useWorkspaceMenuStyles();
  const resolvedBrand = resolveWorkspaceMenuBrand(brand, defaultTitle, defaultImageUrl);
  const imageUrl = resolveSafeWorkspaceMenuImageSource(resolvedBrand.image?.url);

  return (
    <StackV2 direction="horizontal" alignItems="center" gap="s" className={styles.brand}>
      {imageUrl ? (
        <img
          alt={resolvedBrand.image?.altText ?? ''}
          className={styles.brandImage}
          src={imageUrl}
        />
      ) : (
        <Icon
          icon={resolvedBrand.icon}
          width={BRAND_ICON_SIZE}
          height={BRAND_ICON_SIZE}
          className={styles.brandIcon}
        />
      )}
      <TypographyControl fontWeight="semibold" truncate wrap={false}>{resolvedBrand.title}</TypographyControl>
    </StackV2>
  );
};