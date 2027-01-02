// SM4-R: the approved standalone public contract (migration plan §3).
// SiteMegaMenu is the standalone SPFx control: every host value is optional
// and resolved from the prop, the ambient SPFxControlsProvider, or a safe
// default. The controlled presentation contract lives in
// ISiteMegaMenuPresentationProps and stays internal.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { SiteMegaMenuScope } from './SiteMegaMenuScope';

export interface ISiteMegaMenuProps {
  /**
   * SPFx component context. When omitted, the context provided by
   * `SPFxControlsProvider` is used. Without either, the control renders an
   * informational message instead of loading tenant data.
   */
  context?: BaseComponentContext;

  /**
   * Absolute URL of the current page. Defaults to `window.location.href`.
   */
  currentHref?: string;

  /**
   * Page title shown in the breadcrumb. Defaults to the current web title.
   */
  title?: string;

  /**
   * Explicit Fluent UI 9 theme. When omitted, the ambient `SPFxControlsProvider`
   * theme is used; without a provider, the SharePoint default theme is resolved.
   */
  theme?: Theme;

  /**
   * Explicit locale override for control strings. When omitted, the host
   * culture (page context) is used.
   */
  locale?: string;

  /**
   * Groups allowed to edit the menu configuration. Accepts the property-panel
   * string form (`'id1, id2'`) or an array; values are trimmed, de-duplicated
   * and empty entries dropped (same normalization as the source customizer).
   */
  configurationEditorsGroupIds?: string[] | string;

  /**
   * SM5-R: where the menu configuration is persisted.
   * - `'tenant'` (default): the tenant App Catalog library file — backward
   *   compatible with existing configurations.
   * - `'site'`: the hidden "SharePoint Mega Menu" library file on the current
   *   site; every consumer in the same site shares it.
   * - `'local'`: a per-component, per-`configurationId` file on the current
   *   site. Requires `configurationId`.
   */
  scope?: SiteMegaMenuScope;

  /**
   * SM5-R: mandatory when `scope` is `'local'`. Must be a safe filename
   * segment (letters, digits, dots, underscores and hyphens; alphanumeric
   * first and last character, at most 64 characters). Missing or invalid
   * values render a localized error and never issue storage requests.
   */
  configurationId?: string;

  /**
   * Shows the signed-in user's avatar at the end of the menu bar. Selecting it
   * opens the account popup. Defaults to `false`.
   */
  showUser?: boolean;
}