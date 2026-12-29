// SM5-R configuration scope contract (public API). Selects where the menu
// configuration is persisted and which authorization rules apply:
// - 'tenant': the original App Catalog library file (backward compatible).
// - 'site': the hidden library file on the current SharePoint site.
// - 'local': a per-component, per-configurationId file on the current site.
export type SiteMegaMenuScope = 'tenant' | 'site' | 'local';