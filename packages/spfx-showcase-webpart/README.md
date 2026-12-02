# spfx-showcase-webpart

SPFx **1.24.2** web part that showcases the `@spteck/spfx-react-controls` components which read **SharePoint** and **Microsoft Graph** data through the SPFx context.

Every section renders the live control, a props table generated from the control's TypeScript interfaces, and a copy-ready code sample.

## Controls demonstrated

| Section | Control | Data source |
| --- | --- | --- |
| SitePicker | `SitePicker` | Graph Search `POST /v1.0/search/query` (`entityTypes: ["site"]`) |
| SPFilePicker | `SPFilePicker` | SharePoint file picker (`@pnp/spfx-controls-react`) |
| StackedUsers | `StackedUsers` | Graph users supplied by the web part |
| UserProfile | `UserProfile` | Graph `/me` |
| MyTeam | `MyTeam` | Graph `/me/manager`, `/me/directReports` |
| Mensions | `Mensions` | Graph `/users` |
| ListItemActivityMessage | `ListItemActivityMessage` | Graph `getActivitiesByInterval` |
| Aniversaries | `Aniversaries` | Graph users supplied by the web part |

## Required API permissions

The web part requests delegated permissions through the SPFx package (`webApiPermissionRequests` are not declared, so the tenant administrator must approve them for the SharePoint Online service principal):

| Permission | Used by |
| --- | --- |
| `Sites.Read.All` | `SitePicker` (Graph Search), `ListItemActivityMessage` |
| `User.ReadBasic.All` | `StackedUsers`, `MyTeam`, `Mensions`, `Aniversaries` |
| `Files.Read.All` | `SPFilePicker` |

`SitePicker` results are **security-trimmed** by Microsoft Graph Search: they reflect what the signed-in user can already access and are not an exhaustive inventory of every site in the tenant. Search indexing latency can also affect completeness.

## Architecture

```
src/webparts/sharepointdata/
├── SharePointDataWebPart.ts        # BaseClientSideWebPart, ThemeProvider wiring, React 18 root
├── SharePointDataWebPart.manifest.json
├── webPartStyles.ts                # Emotion css() class for the web part DOM element
├── loc/                            # Property pane + environment strings
└── components/
    ├── SharePointData.tsx          # Showcase page (8 sections)
    ├── ISharePointDataProps.ts
    ├── useShowcaseData.ts          # Graph data loader with cancellation
    ├── useSharePointDataStyles.ts  # Emotion css() + Fluent tokens
    ├── sections/                   # Props metadata + code samples
    └── showcase/                   # PageHeader, ShowcaseSection, CodeBlock, ControlProps
```

### Theming

The web part consumes the scoped SPFx `ThemeProvider` directly:

- `tryGetThemeV2()` → Fluent UI 9 `Theme` (preferred).
- `tryGetTheme()` → legacy v8 `IReadonlyTheme`, used for the inverted/dark flag and the `--bodyText` / `--link` / `--linkHovered` CSS variables.
- `resolveSharePointTheme(themeV2, legacyTheme)` from the library normalises both into a single v9 theme, which is passed to `SPFxControlsProvider` and re-applied whenever `themeChangedEvent` fires.

### Styling

All styling uses **`@emotion/css`** with Fluent UI 9 design tokens — no CSS modules. Style factories are `useMemo`-wrapped hooks returning a typed interface of class names, matching the pattern used by the library and the Vite showcase.

## Build and run

This package is intentionally **not** part of the root npm workspaces: the SPFx Heft/webpack toolchain requires an isolated `node_modules`.

```console
cd packages/spfx-showcase-webpart
npm install
```

The library is consumed through `file:../spfx-react-controls`, so build it first from the repository root:

```console
npm run build:lib
```

Then:

| Command | Description |
| --- | --- |
| `npm run type-check` | `tsc --noEmit` |
| `npm run build:dev` | Heft build (TypeScript + ESLint + webpack) |
| `npm run build` | Production build and `.sppkg` packaging |
| `npm run start` | Serve the web part in the hosted SharePoint workbench |

The packaged solution is written to `sharepoint/solution/spfx-showcase-webpart.sppkg`.

## Property pane

| Property | Purpose |
| --- | --- |
| `description` | Free-text description shown above the showcase. |
| `activitySiteId` | Graph site id (`{host},{siteCollectionId},{webId}`) for the activity feed demo. |
| `activityListId` | List/library id for the activity feed demo. |
| `activityItemId` | List item id for the activity feed demo. |

The `ListItemActivityMessage` section renders a configuration hint until all three activity properties are set.

## License

MIT © João Mendes — see [LICENSE](../spfx-react-controls/LICENSE).
