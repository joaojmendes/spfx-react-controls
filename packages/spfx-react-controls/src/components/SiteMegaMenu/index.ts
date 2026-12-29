// Public API for the SiteMegaMenu control (SM4, aligned in SM4-R).
// Exposes the standalone SiteMegaMenu control, the SiteMegaMenuRoot
// integration component and the configuration/props contracts needed to
// consume them. The controlled presentation
// (SiteMegaMenuPresentation/ISiteMegaMenuPresentationProps) stays internal
// until a separate public export is approved. Everything else (editor
// PropertyFields, hooks, popovers, URL/authorization helpers and the private
// M365 Service Health widget) stays internal to the component folder.
export { SiteMegaMenu } from "./components/SiteMegaMenu";
export { SiteMegaMenuRoot } from "./components/SiteMegaMenuRoot";

export type { ISiteMegaMenuProps } from "./models/ISiteMegaMenuProps";
export type { ISiteMegaMenuRootProps } from "./models/ISiteMegaMenuRootProps";
export type { SiteMegaMenuScope } from "./models/SiteMegaMenuScope";

// Configuration contract (tenant "SharePoint Mega Menu" library file).
export type { IWorkspaceMenuConfig } from "./models/IWorkspaceMenuConfig";
export type { IWorkspaceMenuItemConfig } from "./models/IWorkspaceMenuItemConfig";
export type { IWorkspaceMenuLinkConfig } from "./models/IWorkspaceMenuLinkConfig";
export type { IWorkspaceMenuSectionConfig } from "./models/IWorkspaceMenuSectionConfig";
export type { IWorkspaceMenuActionConfig } from "./models/IWorkspaceMenuActionConfig";
export type { IWorkspaceMenuBrandConfig } from "./models/IWorkspaceMenuBrandConfig";
export type { IWorkspaceMenuOptions } from "./models/IWorkspaceMenuOptions";
export type { IWorkspaceMenuToolConfig } from "./models/IWorkspaceMenuToolConfig";
export type { IWorkspaceMenuLinkImageConfig } from "./models/IWorkspaceMenuLinkImageConfig";
export type { IWorkspaceMenuResourceAccessConfig } from "./models/IWorkspaceMenuResourceAccessConfig";

// Audience membership contract consumed by SiteMegaMenu.
export type { IWorkspaceMenuAudienceMembership } from "./models/IWorkspaceMenuAudienceMembership";
export type { IWorkspaceMenuAudienceGroup } from "./models/IWorkspaceMenuAudienceGroup";
export type { IWorkspaceMenuAudienceConfig } from "./models/IWorkspaceMenuAudienceConfig";

// Discriminator unions used by the public contracts.
export type { WorkspaceMenuAudienceMembershipStatus } from "./models/WorkspaceMenuAudienceMembershipStatus";
export type { WorkspaceMenuBuiltInActionKey } from "./models/WorkspaceMenuBuiltInActionKey";
export type { WorkspaceMenuLinkImageSize } from "./models/WorkspaceMenuLinkImageSize";
export type { WorkspaceMenuResourceType } from "./models/WorkspaceMenuResourceType";