// Ported from the inline interface of the source
// useSharePointMegaMenuConfigService.ts (sharepoint-mega-menu@95de470e),
// split into its own file per the library convention. SM5-R additive optional
// member: effective ManageWeb/ManageLists permission on the current web for
// the site/local scopes; absent for the tenant scope (original shape).
export interface IPermissionCheckResult {
  hasTenantAdministratorRole: boolean;
  isConfiguredEditorGroupMember: boolean;
  /** SM5-R: site/local scopes only — current-user manage permission on the current web. */
  hasWebManagePermission?: boolean;
}