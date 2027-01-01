// Copied from sharepoint-mega-menu@95de470e src/utils/workspaceMenuManagerUtils.ts.
// Adaptations (no semantic change):
// - `ISPFilePickerItem` resolves from the sibling SPFilePicker component of
//   this library (verified shape: webUrl/webDavUrl/parentReference/
//   '@sharePoint.endpoint').
// - The source read the private locale bundle via
//   `import * as strings from 'SharePointMegaMenuApplicationCustomizerStrings'`.
//   Per the global localization architecture the factory functions receive the
//   typed `ISiteMegaMenuStrings` bundle as a parameter; the default texts are
//   the exact source meanings.
import type { ISPFilePickerItem } from '../../SPFilePicker';
import type { ISiteMegaMenuStrings } from '../../../models/ISiteMegaMenuStrings';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuSectionConfig } from '../models/IWorkspaceMenuSectionConfig';

export const createKey = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.round(Math.random() * 1000).toString(36)}`;

export const getPickedUrl = (item: ISPFilePickerItem): string => {
  if (typeof item.webUrl === 'string' && item.webUrl.length > 0) return item.webUrl;
  return typeof item.webDavUrl === 'string' ? item.webDavUrl : '';
};

export const getPickedImageUrl = (item: ISPFilePickerItem): string => {
  if (typeof item.webUrl === 'string' && item.webUrl.length > 0) return item.webUrl;
  const endpoint = typeof item['@sharePoint.endpoint'] === 'string' ? item['@sharePoint.endpoint'] : '';
  const driveId = item.parentReference?.driveId;
  return endpoint && driveId ? `${endpoint}/drives/${driveId}/items/${item.id}/content` : '';
};

export const createAction = (strings: ISiteMegaMenuStrings): IWorkspaceMenuActionConfig => ({
  key: createKey('action'),
  text: strings.WorkspaceMenuNewActionDefaultText,
  href: '',
  icon: 'fluent:cursor-click-20-regular',
  isAvailable: true,
  showIconOnly: false,
  buttonAppearance: 'secondary',
  shape: 'rounded',
});

export const createLink = (prefix: string, strings: ISiteMegaMenuStrings): IWorkspaceMenuLinkConfig => ({
  key: createKey(prefix),
  text: strings.WorkspaceMenuNewLinkDefaultText,
  href: '',
  icon: 'fluent-mdl2:link',
});

export const createMenuItem = (strings: ISiteMegaMenuStrings): IWorkspaceMenuItemConfig => ({
  ...createLink('menu', strings),
  text: strings.WorkspaceMenuNewMenuDefaultText,
  items: [],
  sections: [],
});

export const createSection = (strings: ISiteMegaMenuStrings): IWorkspaceMenuSectionConfig => ({
  key: createKey('section'),
  title: strings.WorkspaceMenuNewSectionDefaultText,
  description: '',
  items: [],
});

export const toNumberOrUndefined = (value: string): number | undefined => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : undefined;
};

export const updateArrayItem = <T,>(items: T[], index: number, item: T): T[] =>
  items.map((current, currentIndex) => (currentIndex === index ? item : current));

export const removeArrayItem = <T,>(items: T[], index: number): T[] =>
  items.filter((_, currentIndex) => currentIndex !== index);