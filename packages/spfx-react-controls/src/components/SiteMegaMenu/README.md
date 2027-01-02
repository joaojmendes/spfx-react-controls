# SiteMegaMenu

SharePoint site header mega menu migrated from the SharePoint Mega Menu
application customizer. Renders a tenant-driven navigation bar (brand, items,
panels, actions) with breadcrumb, audience filtering, SharePoint-permission
aware links, and a built-in configuration editor. Built on the library
`MegaMenu`, `Breadcrumb`, and Fluent UI 9 primitives, with lazy-loaded popovers
and the settings editor.

Entry point: `@spteck/spfx-react-controls/site-mega-menu` (also exported from
the package root).

## Components

### `SiteMegaMenu`

The standalone SPFx control. Resolves every host value from the prop first,
then the ambient `SPFxControlsProvider`, then the source-customizer defaults
(current URL for `currentHref`, current web title for `title`, SharePoint
theme, host culture for `locale`), and delegates to `SiteMegaMenuRoot`.
Rendered outside SharePoint with no resolvable context, it shows an
informational message instead of loading tenant data.

### `SiteMegaMenuRoot`

SPFx integration wrapper. Loads the tenant configuration from the
"SharePoint Mega Menu" library file, resolves audience membership and
management rights, and renders the internal controlled presentation with the
resolved state. Use it when the host already resolved `context`,
`currentHref`, `title` and `theme` itself.

The controlled presentation (`SiteMegaMenuPresentation`) is internal until a
separate public export is approved.

## Features

- Tenant-driven `IWorkspaceMenuConfig`: brand (title, icon, image, background
  color), options (panel width, mobile breakpoint, localized action labels),
  actions, tools, and menu items with sections, links, badges, featured
  content, and panel footers.
- Audience targeting: items, sections, and links can require membership of
  configured groups; the control filters them using the supplied
  `audienceMembership` result.
- Permission-aware links: links can declare a `resourceAccess` target
  (site/list/library/page/listItem/file/folder/auto). With an `spfxContext`,
  the control probes the signed-in user's SharePoint permissions lazily and
  caches results per session; links the user cannot access are hidden, and
  branches with potentially accessible descendants stay expandable.
- Built-in actions: Tools popover (editable app launcher), menu settings
  editor, Viva Dashboard, and M365 Service Health. The M365 Service Health
  widget is private to this control and is not part of the public API.
- Configuration editor: with `canManageMenu` enabled, the settings action
  opens a lazy-loaded editor for the full configuration; every save is emitted
  through `onConfigChange`.
- URL safety: all configured navigation targets and image sources pass strict
  URL validation (protocol allowlist, control-character and protocol-relative
  rejection) before rendering.
- Responsive: desktop bar with overflow, and a drawer layout below
  `mobileBreakpoint`. The mobile bar fits screens down to 280px with the
  built-in actions: the brand title is truncated first, and the actions wrap
  only when they need more than one row.
- Square corners: the bar and its loading skeleton fill the full width edge to
  edge.
- Signed-in user: `showUser` adds the user's avatar at the end of the bar. It
  opens an account popup with the organization, photo, name, email, and the
  sign out, account, profile, and switch account links.
- Localized control labels through the shared library localization namespace
  (`siteMegaMenu` + `common`), available in all 46 locales.

## Signed-in user

```tsx
<SiteMegaMenu showUser />
```

- `showUser` is off by default. Nothing is shown to anonymous guests.
- The name, email, and photo come from SharePoint. The organization name comes
  from one Microsoft Graph request (`GET /organization`, delegated `User.Read`)
  made when the popup opens; without that permission the name is left out.
- The profile link needs the Microsoft Entra identity of the page context and is
  left out without it.
- The account and profile links target the worldwide Microsoft 365 cloud.

## Configuration scopes

`scope` selects where the menu configuration is persisted. All three scopes
reuse the same hidden "SharePoint Mega Menu" document library and the same
configuration schema.

| Scope | Storage location | File name | Sharing |
| --- | --- | --- | --- |
| `tenant` (default) | Tenant App Catalog library (discovered via `SP_TenantSettings_Current`, original behavior) | `sharePointMegaMenu.json` | Every site in the tenant. Existing configurations work without migration. |
| `site` | Current site library (`context.pageContext.web.absoluteUrl`) | `sharePointMegaMenu.json` | Every consumer on the same site. |
| `local` | Current site library | `sharePointMegaMenu-{componentId}-{configurationId}.json` | One component instance only. `componentId` comes from `context.manifest.id` automatically; `configurationId` is mandatory. |

Behavior details:

- `configurationId` is validated as a safe filename segment; a missing or
  invalid value (or an unavailable manifest component id) renders a
  localized error message and issues **no storage requests**.
- Viewing a page never creates the library. The first save by someone who may
  manage the menu creates it. If the library exists but was made visible,
  opening the page as a menu manager hides it again.
- The control never falls back to another scope when the configured one has
  no configuration.
- Management rights: tenant scope keeps the original rules (tenant
  administrator or configured editor group). Site and local scope also grant
  editing to users with the SharePoint **Manage Web** permission on the
  current site (a single lightweight effective-permissions probe; Manage
  Lists alone is not a grant), or the configured editor groups. Providing a
  `configurationId` never grants write access by itself.
- Configuration and authorization caches are isolated by scope, storage web,
  file name, and signed-in user; changing scope or `configurationId` cannot
  make a pending operation write to a different scope or file.

```tsx
<SiteMegaMenu scope="tenant" />
<SiteMegaMenu scope="site" />
<SiteMegaMenu scope="local" configurationId="header" />
```

## Usage

### Standalone control (recommended)

```tsx
import { SiteMegaMenu } from '@spteck/spfx-react-controls/site-mega-menu';

// Minimal: context from SPFxControlsProvider, everything else resolved
// from the host (current URL, web title, SharePoint theme, host culture).
<SiteMegaMenu />;

// Explicit overrides (same semantics as the source application customizer):
<SiteMegaMenu
  context={this.context}
  currentHref={window.location.href}
  title="Contoso Portal"
  configurationEditorsGroupIds="<group-object-id-1>, <group-object-id-2>"
/>;
```

### SPFx host with explicit resolution

```tsx
import { SiteMegaMenuRoot } from '@spteck/spfx-react-controls/site-mega-menu';

// Inside an SPFx extension/WebPart render:
<SiteMegaMenuRoot
  context={this.context}
  currentHref={window.location.href}
  title={pageContext.web.title}
  theme={theme}
  configurationEditorsGroupIds={['<group-object-id>']}
/>;
```

## `ISiteMegaMenuRootProps`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | Yes | SPFx context used for configuration, audience, and permission resolution. |
| `currentHref` | `string` | Yes | Absolute URL of the current page. |
| `title` | `string` | Yes | Current page title shown in the breadcrumb. |
| `theme` | `Theme` | Yes | Fluent UI theme applied to the menu. |
| `locale` | `string` | No | Explicit locale override for control strings. Defaults to the host culture (page context). |
| `configurationEditorsGroupIds` | `string[]` | No | Group object ids allowed to edit the menu when management rights are not otherwise resolved. |
| `scope` | `SiteMegaMenuScope` | No | Configuration persistence scope: `'tenant'`, `'site'`, or `'local'`. Defaults to `'tenant'` (backward compatible). |
| `configurationId` | `string` | No | Mandatory when `scope="local"`. Combined with the manifest component id to resolve the per-instance configuration file. |
| `showUser` | `boolean` | No | Shows the signed-in user's avatar and account popup. Defaults to `false`. |

## `ISiteMegaMenuProps` (standalone control)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | No | SPFx context. Defaults to the `SPFxControlsProvider` context; without either, an informational message is rendered. |
| `currentHref` | `string` | No | Absolute URL of the current page. Defaults to `window.location.href`. |
| `title` | `string` | No | Page title shown in the breadcrumb. Defaults to the current web title. |
| `theme` | `Theme` | No | Explicit Fluent UI 9 theme. Defaults to the `SPFxControlsProvider` theme, then the SharePoint default theme. |
| `locale` | `string` | No | Explicit locale override for control strings. Defaults to the host culture. |
| `configurationEditorsGroupIds` | `string[] \| string` | No | Groups allowed to edit the menu. Accepts the property-panel string form (`'id1, id2'`); values are trimmed, de-duplicated and empty entries dropped. |
| `scope` | `SiteMegaMenuScope` | No | Configuration persistence scope: `'tenant'`, `'site'`, or `'local'`. Defaults to `'tenant'` (backward compatible). |
| `configurationId` | `string` | No | Mandatory when `scope="local"`. Combined with the manifest component id to resolve the per-instance configuration file. Must be a safe filename segment; a missing or invalid value renders a localized error without any storage requests. |
| `showUser` | `boolean` | No | Shows the signed-in user's avatar and account popup. Defaults to `false`. |

## Configuration contract

### `IWorkspaceMenuConfig`

| Property | Type | Description |
| --- | --- | --- |
| `brand` | `IWorkspaceMenuBrandConfig` | `title?`, `icon?` (Iconify id), `image?`, `backgroundColor?`. |
| `options` | `IWorkspaceMenuOptions` | `panelWidth?`, `mobileBreakpoint?`, `overflowMenuLabel?`, `mobileMenuLabel?`, `closeMobileMenuLabel?`. |
| `actions` | `IWorkspaceMenuActionConfig[]` | Built-in action keys: `tools`, `settings`, `vivaDashboard`, `m365ServiceHealth`; plus custom actions. Missing built-ins fall back to defaults; `tools` and `settings` are always present when management is allowed. |
| `tools` | `IWorkspaceMenuToolConfig[]` | Tools popover entries (`IAppItem` without `icon`). |
| `items` | `IWorkspaceMenuItemConfig[]` | Top-level menu items (required). |

### `IWorkspaceMenuItemConfig` / links / sections

Items extend `IWorkspaceMenuLinkConfig` (`key`, `text`, `description`, `href`,
`icon`, `image`, `overflowPriority`, `audience`, `resourceAccess`) and add
`badgeText`, `featuredTitle`, `featuredDescription`, `panelFooterText`,
`panelFooterButtons`, `items` (flat links), and `sections`
(`IWorkspaceMenuSectionConfig`: `key`, `title`, `description?`, `items`,
`audience?`, `resourceAccess?`).

### Audience

`audience: { group: { id, displayName } }` on items, sections, and links. The
control keeps targeted nodes only when the supplied `audienceMembership`
resolves with a matching group id.

### Resource access

`resourceAccess` targets a SharePoint resource (`type`, `siteUrl`, plus
`listId`/`itemId`/`serverRelativeUrl`/`targetUrl` depending on the type).
Resolution is lazy, cached for the session, and fails closed while resolving
or on error. `inheritFromParent` reuses the parent result only when explicitly
configured.

## Lazy loading

The tools/settings/settings-panel and popover surfaces are loaded with
`React.lazy` and mount on first activation, keeping the initial menu render
light. The settings editor module is internal and never bundled into the
public entry output.

## Notes

- The M365 Service Health widget is intentionally private; there is no public
  export for it.
- Configuration persistence is host-owned: wire `onConfigChange` (or use
  `SiteMegaMenuRoot`, which persists to the tenant library file).