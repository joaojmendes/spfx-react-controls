// Ported from the source IUseSharePointMegaMenuConfigServiceOptions
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuRuntime.ts), split
// into its own file per the library convention. Only adaptation: the source
// typed `context` as ApplicationCustomizerContext while the implementation
// only ever used BaseComponentContext members (pageContext, spHttpClient,
// msGraphClientFactory, aadTokenProviderFactory); SM2A adopts
// BaseComponentContext to match the library's SPFx integration seam.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { SiteMegaMenuScope } from './SiteMegaMenuScope';

export interface IUseSiteMegaMenuConfigServiceOptions {
  context: BaseComponentContext;
  configurationEditorsGroupIds?: string[];
  /** SM5-R: configuration persistence scope. Defaults to 'tenant' (backward compatible). */
  scope?: SiteMegaMenuScope;
  /** SM5-R: mandatory, filename-safe configuration identifier for the 'local' scope. */
  configurationId?: string;
}