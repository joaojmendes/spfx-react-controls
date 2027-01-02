// SM2B runtime port: extracted from the source ISharePointMegaMenuRootProps
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuComponentProps.ts),
// split into one interface per file per the library standard.
// Adaptations (approved removals): `context` is typed as BaseComponentContext
// (same as SM2A); the source `applicationContext` prop only fed the removed
// licensing host and the SM3-deferred popovers, so it is not part of this
// contract yet. Localization is provided by the host's library provider
// (SPFxControlsProvider/LocalizationProvider), not by the root itself.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { SiteMegaMenuScope } from './SiteMegaMenuScope';

export interface ISiteMegaMenuRootProps {
  context: BaseComponentContext;
  currentHref: string;
  title: string;
  theme: Theme;
  /** SM5-R: configuration persistence scope. Defaults to 'tenant'. */
  scope?: SiteMegaMenuScope;
  /** SM5-R: mandatory, filename-safe configuration identifier for the 'local' scope. */
  configurationId?: string;
  /**
   * SM4-R: explicit locale override for control strings. When omitted, the
   * host culture (page context) is used, preserving the SM2 behavior.
   */
  locale?: string;
  configurationEditorsGroupIds?: string[];
  /** Shows the signed-in user's avatar and account popup. Defaults to false. */
  showUser?: boolean;
}