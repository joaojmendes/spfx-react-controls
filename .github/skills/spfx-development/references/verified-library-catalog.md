# Verified library catalog — @spteck/spfx-react-controls

Snapshot of the library's public surface. **This is a starting point, not a substitute for inspecting the installed version.** Always regenerate a project-specific inventory before relying on it.

## Snapshot metadata

- Package: `@spteck/spfx-react-controls`
- Version at snapshot time: `1.1.0`
- Source repository: `joaojmendes/spfx-react-controls` (monorepo, package at `packages/spfx-react-controls`)
- Main entrypoint: `.` (ESM + CJS, types in `dist/index.d.ts`)

## Approved entrypoints

Import from the package root (`@spteck/spfx-react-controls`) or from the documented subpath entrypoints below. Do **not** deep-import private implementation files (e.g. `dist/components/...` internals) unless the subpath is explicitly listed in the package `exports` map.

### Subpath entrypoints (kebab-case modules)

accordion, activity-item, adaptive-card-host, anniversaries, apps, aspect-ratio, background-image, blockquote, breadcrumb, button-menu, calendar-control, card, carousel, center, choice-group, cloud-drive, color-picker, compact-calendar, container, content-renderer, content-type-picker, custom-control-bar, custom-tooltip, dashboard, details-list, drop-down-field, dropzone, email, emoji-picker, event-big-card, event-card, event-card-compact, event-card-meta, event-date-badge, event-feed, event-mini-card, event-mini-list, field-collection-data, field-picker, file-type-icon, fluent-ui-provider, folder-picker, generic-overflow-menu, grid, heat-map, hero, icon-button, icon-picker, inline-svg, input-field, item-picker, kpi-control, layout, list-item-activity-message, list-item-attachments, list-item-comments, list-picker, list-toolbar, live-persona, location-picker, markdown-renderer, marquee, mega-menu, mentions, mermaid-diagram, my-licenses, my-team, navigation, news-big-card, news-card, news-card-compact, news-feed, news-stats, news-trending-feed, otp-field, people-picker, pdf-viewer, photo-album, photo-album/server, placeholder, poll, popup, progress, qr-code, recently-shared-insights, recently-used-insights, render-adaptive-card, render-dialog, render-drawer, render-header, render-label, render-spinner, rich-text-editor, search-control, security-trimmed-control, select-day, select-month, select-time, select-view, select-week, share-dialog, show-error, show-message, site-picker, skeleton, sp-file-picker, space, spfx, split-pane, spoiler, spotlight, stack, stacked-users, stepper, task, taxonomy-picker, team-channel-picker, team-picker, teams, term-set-navigation, text-control, timeline, tree-control, trending-insights, typography-control, user-card, user-groups, user-profile, video-player, world-map

### Notable controls relevant to common SPFx work

| Capability | Control / entrypoint |
| --- | --- |
| People search / selection | `PeoplePicker` (`people-picker`) |
| Org chart / company directory | `OrganizationChart` (root export) |
| User profile card | `UserProfile`, `UserCard` |
| List/table rendering | `DetailsList` |
| Pickers (site, folder, list, team, taxonomy, file, item, content type) | `SitePicker`, `FolderPicker`, `ListPicker`, `TeamPicker`, `TaxonomyPicker`, `SPFilePicker`, `ItemPicker`, `ContentTypePicker` |
| Dialogs / drawers / popups | `RenderDialog`, `RenderDrawer`, `Popup`, `ShareDialog` |
| Notifications / messages | `ShowMessage`, `ShowError` |
| Layout | `Stack`, `Grid`, `Container`, `Center`, `Space`, `SplitPane`, `Layout` |
| Loading / empty states | `RenderSpinner`, `Skeleton`, `Placeholder` |
| Navigation | `Navigation`, `MegaMenu`, `TermSetNavigation`, `Breadcrumb` |
| Adaptive cards / Markdown / Mermaid | `RenderAdaptiveCard`, `AdaptiveCardHost`, `MarkdownRenderer`, `MermaidDiagram` |
| SPFx context | `SPFxControlsProvider`, `spfx` entrypoint |

## Generating a project-specific inventory

Run the inventory script from the target project root (it resolves the installed package, not this repository):

```bash
node .github/skills/spfx-development/scripts/inventory.mjs            # human-readable summary
node .github/skills/spfx-development/scripts/inventory.mjs --json     # machine-readable
node .github/skills/spfx-development/scripts/inventory.mjs --pkg @spteck/other-package
```

The script reports:

1. Installed version (from `node_modules/@spteck/spfx-react-controls/package.json`).
2. All `exports` subpaths declared by the package.
3. Top-level named exports from the main entrypoint's type declarations (`dist/index.d.ts`).

If the script cannot resolve the package, the project does not have it installed — say so instead of guessing exports. Update this catalog only after verifying against a released package version.