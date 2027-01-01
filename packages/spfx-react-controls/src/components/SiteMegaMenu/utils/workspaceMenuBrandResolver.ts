import type { IWorkspaceMenuBrandConfig } from '../models/IWorkspaceMenuBrandConfig';
import type { IResolvedWorkspaceMenuBrand } from '../models/IResolvedWorkspaceMenuBrand';
import { normalizeWorkspaceMenuBackgroundColor } from './workspaceMenuColors';

export const DEFAULT_WORKSPACE_MENU_BRAND_ICON = 'fluent:window-apps-24-regular';

export const resolveDefaultWorkspaceMenuTitle = (
  extensionTitle: string | undefined,
  siteTitle: string,
): string => extensionTitle?.trim() || siteTitle.trim();

export const resolveWorkspaceMenuBrand = (
  brand: IWorkspaceMenuBrandConfig | undefined,
  defaultTitle: string,
  defaultImageUrl?: string,
): IResolvedWorkspaceMenuBrand => {
  const configuredIcon = brand?.icon?.trim();
  const configuredImage = brand?.image?.url.trim() ? brand.image : undefined;
  const siteImageUrl = defaultImageUrl?.trim();
  const image = configuredImage ?? (!configuredIcon && siteImageUrl
    ? { url: siteImageUrl, altText: '' }
    : undefined);

  return {
    title: brand?.title?.trim() || defaultTitle.trim(),
    icon: configuredIcon || DEFAULT_WORKSPACE_MENU_BRAND_ICON,
    image,
  };
};

export const createPersistedWorkspaceMenuBrand = (
  brand: IWorkspaceMenuBrandConfig | undefined,
  defaultTitle: string,
  defaultImageUrl?: string,
): IWorkspaceMenuBrandConfig => {
  const resolvedBrand = resolveWorkspaceMenuBrand(brand, defaultTitle, defaultImageUrl);
  const backgroundColor = normalizeWorkspaceMenuBackgroundColor(brand?.backgroundColor);
  const persistedBrand = backgroundColor ? { backgroundColor } : {};

  return resolvedBrand.image
    ? { title: resolvedBrand.title, image: resolvedBrand.image, ...persistedBrand }
    : { title: resolvedBrand.title, icon: resolvedBrand.icon, ...persistedBrand };
};
