import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuAudienceConfig } from '../models/IWorkspaceMenuAudienceConfig';
import type { IWorkspaceMenuAudienceGroup } from '../models/IWorkspaceMenuAudienceGroup';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuSectionConfig } from '../models/IWorkspaceMenuSectionConfig';
import type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
export type { IWorkspaceMenuAudienceMembership } from '../models/IWorkspaceMenuAudienceMembership';
export type { WorkspaceMenuAudienceMembershipStatus } from '../models/WorkspaceMenuAudienceMembershipStatus';
import { isWorkspaceMenuHomeItem } from './workspaceMenuBreadcrumb';

const normalizeGroupId = (groupId: string): string => groupId.trim().toLocaleLowerCase();

const getAudienceGroup = (
  audience?: IWorkspaceMenuAudienceConfig,
): IWorkspaceMenuAudienceGroup | undefined => audience?.group?.id?.trim()
  ? audience.group
  : undefined;

export const hasWorkspaceMenuAudienceTargeting = (
  audience?: IWorkspaceMenuAudienceConfig,
): boolean => !!getAudienceGroup(audience);

export const collectWorkspaceMenuAudienceGroupIds = (
  config?: IWorkspaceMenuConfig,
): string[] => {
  if (!config) return [];

  const groupIds = new Map<string, string>();
  const collect = (audience?: IWorkspaceMenuAudienceConfig): void => {
    const audienceGroup = getAudienceGroup(audience);
    if (!audienceGroup) return;
    const normalizedId = normalizeGroupId(audienceGroup.id);
    if (normalizedId && !groupIds.has(normalizedId)) {
      groupIds.set(normalizedId, audienceGroup.id.trim());
    }
  };
  const collectLink = (link: IWorkspaceMenuLinkConfig): void => collect(link.audience);

  (config.actions ?? []).forEach(collectLink);
  config.items.forEach((item) => {
    if (!isWorkspaceMenuHomeItem(item)) collectLink(item);
    (item.items ?? []).forEach(collectLink);
    (item.panelFooterButtons ?? []).forEach(collectLink);
    (item.sections ?? []).forEach((section) => {
      collect(section.audience);
      section.items.forEach(collectLink);
    });
  });

  return Array.from(groupIds.values());
};

export const isWorkspaceMenuAudienceVisible = (
  audience: IWorkspaceMenuAudienceConfig | undefined,
  membership: IWorkspaceMenuAudienceMembership,
): boolean => {
  if (!hasWorkspaceMenuAudienceTargeting(audience)) return true;
  if (membership.status !== 'resolved') return false;

  const memberGroupIds = new Set(membership.groupIds.map(normalizeGroupId));
  const audienceGroup = getAudienceGroup(audience);
  return !!audienceGroup && memberGroupIds.has(normalizeGroupId(audienceGroup.id));
};

const filterLink = (
  link: IWorkspaceMenuLinkConfig,
  membership: IWorkspaceMenuAudienceMembership,
): IWorkspaceMenuLinkConfig | undefined => (
  isWorkspaceMenuAudienceVisible(link.audience, membership) ? link : undefined
);

const filterSection = (
  section: IWorkspaceMenuSectionConfig,
  membership: IWorkspaceMenuAudienceMembership,
): IWorkspaceMenuSectionConfig | undefined => {
  if (!isWorkspaceMenuAudienceVisible(section.audience, membership)) return undefined;

  const items = section.items
    .map((link) => filterLink(link, membership))
    .filter((link): link is IWorkspaceMenuLinkConfig => !!link);
  return items.length > 0 || section.items.length === 0 ? { ...section, items } : undefined;
};

const hasVisibleItemContent = (item: IWorkspaceMenuItemConfig): boolean => (
  !!item.href
  || !!item.items?.length
  || !!item.sections?.length
  || !!item.featuredTitle
  || !!item.featuredDescription
  || !!item.panelFooterText
  || !!item.panelFooterButtons?.length
);

const filterItem = (
  item: IWorkspaceMenuItemConfig,
  membership: IWorkspaceMenuAudienceMembership,
): IWorkspaceMenuItemConfig | undefined => {
  const isHome = isWorkspaceMenuHomeItem(item);
  if (!isHome && !isWorkspaceMenuAudienceVisible(item.audience, membership)) return undefined;

  const visibleItem: IWorkspaceMenuItemConfig = isHome
    ? { ...item, audience: undefined }
    : item;

  const items = (visibleItem.items ?? [])
    .map((link) => filterLink(link, membership))
    .filter((link): link is IWorkspaceMenuLinkConfig => !!link);
  const panelFooterButtons = (visibleItem.panelFooterButtons ?? [])
    .map((button) => filterLink(button, membership))
    .filter((button): button is IWorkspaceMenuLinkConfig => !!button);
  const sections = (visibleItem.sections ?? [])
    .map((section) => filterSection(section, membership))
    .filter((section): section is IWorkspaceMenuSectionConfig => !!section);
  const filteredItem: IWorkspaceMenuItemConfig = {
    ...visibleItem,
    items: visibleItem.items ? items : undefined,
    panelFooterButtons: visibleItem.panelFooterButtons ? panelFooterButtons : undefined,
    sections: visibleItem.sections ? sections : undefined,
  };

  return hasVisibleItemContent(filteredItem) || !hasVisibleItemContent(visibleItem)
    ? filteredItem
    : undefined;
};

const isRequiredAction = (action: IWorkspaceMenuActionConfig): boolean => (
  ['tools', 'settings'].indexOf(action.actionKey || action.key) !== -1
);

const removeHomeAudienceTargeting = (
  config: IWorkspaceMenuConfig,
): IWorkspaceMenuConfig => {
  let changed = false;
  const items = config.items.map((item) => {
    if (!isWorkspaceMenuHomeItem(item) || !item.audience) return item;
    changed = true;
    const homeItem = { ...item };
    delete homeItem.audience;
    return homeItem;
  });
  return changed ? { ...config, items } : config;
};

export const filterWorkspaceMenuConfigByAudience = (
  config: IWorkspaceMenuConfig,
  membership: IWorkspaceMenuAudienceMembership,
): IWorkspaceMenuConfig => {
  const sanitizedConfig = removeHomeAudienceTargeting(config);
  if (collectWorkspaceMenuAudienceGroupIds(sanitizedConfig).length === 0) return sanitizedConfig;

  return {
    ...sanitizedConfig,
    actions: sanitizedConfig.actions?.filter((action) => (
      isRequiredAction(action) || isWorkspaceMenuAudienceVisible(action.audience, membership)
    )),
    items: sanitizedConfig.items
      .map((item) => filterItem(item, membership))
      .filter((item): item is IWorkspaceMenuItemConfig => !!item),
  };
};
