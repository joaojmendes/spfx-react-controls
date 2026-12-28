// Ported from the inline interface of the source
// useSharePointMegaMenuConfigService.ts (sharepoint-mega-menu@95de470e),
// split into its own file per the library convention. Shape unchanged.
export interface ISharePointListRestItem {
  Id?: string;
  Hidden?: boolean;
  RootFolder?: {
    ServerRelativeUrl?: string;
  };
}