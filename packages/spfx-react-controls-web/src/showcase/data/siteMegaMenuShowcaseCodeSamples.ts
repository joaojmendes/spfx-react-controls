// Code snippets are intentionally kept in sync with
// src/showcase/samples/siteMegaMenu/SiteMegaMenuShowcase.tsx.

export const siteMegaMenuScopeCode = `import { SiteMegaMenu } from '@spteck/spfx-react-controls';

// Configuration persistence scope (default: "tenant" — backward compatible).
//
// tenant: original behavior. Discovered from the tenant App Catalog and
//         shared by every site (sharePointMegaMenu.json).
// site:   stored in the current site's "SharePoint Mega Menu" library and
//         shared by every consumer on this site.
// local:  stored per component instance in the current site library as
//         sharePointMegaMenu-{componentId}-{configurationId}.json. The
//         component ID is read from the SPFx manifest automatically and
//         configurationId is mandatory (validated as a safe filename).
export const ScopedSiteHeaderExamples = () => (
  <>
    <SiteMegaMenu scope="tenant" />
    <SiteMegaMenu scope="site" />
    <SiteMegaMenu scope="local" configurationId="header" />
  </>
);`;

export const siteMegaMenuStandaloneCode = `import { SiteMegaMenu } from '@spteck/spfx-react-controls';

// Standalone SPFx control: every host value is optional and resolved from
// the prop, the ambient SPFxControlsProvider, or the source-customizer
// defaults (current URL, current web title, SharePoint theme, host culture).
export const SiteHeaderExample = () => <SiteMegaMenu />;`;

export const siteMegaMenuOverridesCode = `import { SiteMegaMenu } from '@spteck/spfx-react-controls';

// Approved property overrides (same semantics as the source application
// customizer). Rendered outside SharePoint without a resolvable SPFx
// context, the control shows an informational message instead of loading
// tenant data.
export const OverriddenSiteHeaderExample = () => (
  <SiteMegaMenu
    currentHref={window.location.href}
    title="Contoso Portal"
    locale="pt-PT"
    configurationEditorsGroupIds="<group-object-id-1>, <group-object-id-2>"
  />
);`;

export const siteMegaMenuRootCode = `import { SiteMegaMenuRoot } from '@spteck/spfx-react-controls/site-mega-menu';

// When the host already resolved the values itself, delegate through the
// SiteMegaMenuRoot integration component.
export const ExplicitResolutionExample = ({ context, theme }) => (
  <SiteMegaMenuRoot
    context={context}
    currentHref={window.location.href}
    title={context.pageContext.web.title}
    theme={theme}
    configurationEditorsGroupIds={['<group-object-id>']}
  />
);`;