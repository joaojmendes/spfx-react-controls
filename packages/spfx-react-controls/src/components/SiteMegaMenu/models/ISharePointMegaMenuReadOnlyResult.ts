// Ported from the inline interface of the source
// useSharePointMegaMenuConfigService.ts (sharepoint-mega-menu@95de470e),
// split into its own file per the library convention. `libraryExists` was
// dropped: loading no longer provisions a missing library.
import type { ISharePointMegaMenuConfigFile } from './ISharePointMegaMenuConfigFile';
import type { ISharePointStorageLibrary } from './ISharePointStorageLibrary';

export interface ISharePointMegaMenuReadOnlyResult {
  library?: ISharePointStorageLibrary;
  configFile?: ISharePointMegaMenuConfigFile;
}