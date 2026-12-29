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

### `SiteMegaMenuRoot`

SPFx integration wrapper. Loads the tenant configuration from the
"SharePoint Mega Menu" library file, resolves audience membership and
management rights, and renders `SiteMegaMenu` with the resolved state. Use it
from an SPFx extension or WebPart that has a `BaseComponentContext`.

### `SiteMegaMenu`

The presentation and behavior control. Accepts the configuration and resolved
state directly, which also allows non-SPFx hosts (and the showcase) to drive
it with their own data source.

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
  `mobileBreakpoint`.
- Localized control labels through the shared library localization namespace
  (`siteMegaMenu` + `common`), available in all 46 locales.

## Usage

### SPFx host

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

### Custom host

```tsx
import { SiteMegaMenu } from '@spteck/spfx-react-controls/site-mega-menu';
import type { IWorkspaceMenuConfig } from '@spteck/spfx-react-controls/site-mega-menu';

const config: IWorkspaceMenuConfig = {
  brand: { title: 'Contoso Portal', icon: 'fluent:home-24-regular' },
  items: [
    {
      key: 'projects',
      text: 'Projects',
      icon: 'fluent:briefcase-24-regular',
      sections: [
        {
          key: 'active',
          title: 'Active projects',
          items: [
            { key: 'alpha', text: 'Project Alpha', href: '/sites/projects/alpha' },
          ],
        },
      ],
    },
  ],
};

<SiteMegaMenu
  currentHref="https://contoso.sharepoint.com/sites/portal/projects"
  title="Projects"
  config={config}
  audienceMembership={{ status: 'not-required', groupIds: [] }}
  canManageMenu={false}
  onConfigChange={(next) => persistConfig(next)}
/>;
```

## `ISiteMegaMenuRootProps`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | Yes | SPFx context used for configuration, audience, and permission resolution. |
| `currentHref` | `string` | Yes | Absolute URL of the current page. |
| `title` | `string` | Yes | Current page title shown in the breadcrumb. |
| `theme` | `Theme` | Yes | Fluent UI theme applied to the menu. |
| `configurationEditorsGroupIds` | `string[]` | No | Group object ids allowed to edit the menu when management rights are not otherwise resolved. |

## `ISiteMegaMenuProps`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `currentHref` | `string` | Yes | Absolute URL of the current page (breadcrumb, selection, relative links). |
| `title` | `string` | Yes | Current page title shown in the breadcrumb. |
| `config` | `IWorkspaceMenuConfig` | No | Tenant menu configuration. Defaults to built-in options/actions with an empty item list. |
| `audienceMembership` | `IWorkspaceMenuAudienceMembership` | Yes | Resolved membership: `status` (`not-required` \| `resolving` \| `resolved` \| `failed`) plus matched `groupIds`. |
| `canManageMenu` | `boolean` | Yes | Enables the settings action and editor when true. |
| `spfxContext` | `BaseComponentContext` | No | Enables site-root resolution, default branding, and resource permission probes. |
| `locale` | `string` | No | Explicit locale override for control strings. |
| `theme` | `Theme` | No | Optional Fluent UI theme. |
| `onConfigChange` | `(config: IWorkspaceMenuConfig) => void \| Promise<void>` | No | Emitted on every editor save. |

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