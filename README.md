# spfx-react-controls

Monorepo for **`@spteck/spfx-react-controls`** — React controls built exclusively for the SharePoint Framework (SPFx 1.24.2 / React 18 / Fluent UI 9) — plus its showcases.

![SPFx React Controls showcase](./docs/images/showcase.png)

<<<<<<< HEAD
## Changes in 1.2.1

- `CompanyDirectory` fix: mounting the control no longer triggers an infinite render loop that could freeze interaction in the host SPA.

See the [1.2.1 changelog](./packages/spfx-react-controls/CHANGELOG.md#121---2026-12-14) for details.

=======
>>>>>>> origin/main
## Changes in 1.2.0

- `OrganizationChart` renders the reporting hierarchy from Microsoft Graph with grid/hierarchical views, person cards, contact actions, direct reports and peers panels, and search.
- `CompanyDirectory` provides a people directory with card grid and list views, avatar photos, debounced Graph-backed search, AI-assisted filtering, per-person actions, and infinite scroll.

See the [1.2.0 changelog](./packages/spfx-react-controls/CHANGELOG.md#120---2026-12-14) for the full list and the [control catalog](./docs/control-catalog.md) for examples.

## Changes in 1.1.0

- `Dashboard` can opt in to smart packing to fill available grid gaps as the container width changes.
- Dashboard layouts preserve configured card sizes during responsive reflows and support IndexedDB persistence with smart packing enabled.

See the [1.1.0 changelog](./packages/spfx-react-controls/CHANGELOG.md#110---2026-12-10) for the full list and the [control catalog](./docs/control-catalog.md) for examples.
## Changes in 1.0.2

- `ContentTypePicker` browses site, list, and library content types.
- `PeoplePicker` searches the Microsoft Graph directory and supports single and multiple selection.
- `Placeholder` provides a Fluent 2 empty state for web parts that need setup.
- `Progress` shows the status of sequential actions.

See the [1.0.2 changelog](./packages/spfx-react-controls/CHANGELOG.md#102---2026-12-04) for the full list and the [control catalog](./docs/control-catalog.md) for examples.

## Packages

| Package | Path | Description |
| --- | --- | --- |
| [`@spteck/spfx-react-controls`](./packages/spfx-react-controls) | `packages/spfx-react-controls` | The control library published to npm. |
| [`spfx-react-controls-web`](./packages/spfx-react-controls-web) | `packages/spfx-react-controls-web` | Vite + React 18 browser showcase for the library. |
| [`spfx-showcase-webpart`](./packages/spfx-showcase-webpart) | `packages/spfx-showcase-webpart` | SPFx 1.24.2 web part showcasing the controls that read SharePoint and Microsoft Graph data. |
| [`spfx-showcase-spa`](./packages/spfx-showcase-spa) | `packages/spfx-showcase-spa` | Full-width/full-page SPFx 1.24.2 host for the exact web showcase layout, routes, and examples. |

> `spfx-showcase-webpart` and `spfx-showcase-spa` are **not** part of the npm
> workspaces. Each SPFx Heft/webpack project keeps an isolated `node_modules`
> and is installed separately (see their READMEs).

## Getting started

```console
npm install
```

This installs every workspace from the root. Node **20.19+** or **22.12+** is required.

Install the isolated SPFx SPA dependencies separately:

```console
npm install --prefix packages/spfx-showcase-spa
```

Use Node.js **22.14+** for the SPFx SPA project.

## Root scripts

| Script | Description |
| --- | --- |
| `npm run build` | Build the library, web showcase, and production SPFx SPA package. |
| `npm run build:lib` | Build only `@spteck/spfx-react-controls`. |
| `npm run build:web` | Build only the web showcase. |
| `npm run build:spa` | Build the full-width SPFx showcase `.sppkg`. |
| `npm run dev` | Start the web showcase dev server. |
| `npm run dev:lib` | Rebuild the library in watch mode. |
| `npm run dev:spa` | Start the SPFx showcase server on port 4321. Stop any other SPFx dev server first. |
| `npm run test` | Run the library unit tests (Vitest). |
| `npm run lint` | Lint the workspaces and the isolated SPFx SPA. |
| `npm run type-check` | Type-check the library and SPFx SPA. |

## Working on the library

The web showcase consumes the library's **built** output (`dist/`), not its source. After changing library code, rebuild it:

```console
npm run build:lib
```

Then start the showcase:

```console
npm run dev
```

## Documentation

Start with the [documentation index](./docs/README.md).

**For consumers**

- [Getting started](./docs/getting-started.md) — install, wrap your web part in `SPFxControlsProvider`, and render your first control.
- [Control catalog](./docs/control-catalog.md) — every control and hook, grouped by category.
- [Theming and localization](./docs/theming-and-localization.md) — SharePoint themes and string overrides.
- Per-control props tables and samples: [`packages/spfx-react-controls/src/components/<Control>/README.md`](./packages/spfx-react-controls/src/components)
- `SPFxControlsProvider`, theme handling and `useSPFxContext`: [`packages/spfx-react-controls/src/spfx/README.md`](./packages/spfx-react-controls/src/spfx/README.md)

**For maintainers and contributors**

- [Contributing](./CONTRIBUTING.md) · [Governance](./GOVERNANCE.md) · [Support](./SUPPORT.md) · [Security](./SECURITY.md)
- [Releasing](./docs/maintainers/releasing.md) · [Repository settings](./docs/maintainers/repository-settings.md)

**Showcases**

- Showcase architecture: [`packages/spfx-react-controls-web/src/showcase/README.md`](./packages/spfx-react-controls-web/src/showcase/README.md)
- SPFx web part showcase: [`packages/spfx-showcase-webpart/README.md`](./packages/spfx-showcase-webpart/README.md)
- Full-page SPFx showcase: [`packages/spfx-showcase-spa/README.md`](./packages/spfx-showcase-spa/README.md)

## Contributing

Anyone can open issues and pull requests. All pull requests target the `dev` branch; `main` holds released code only. The maintainer, [@joaojmendes](https://github.com/joaojmendes), reviews every pull request and is the only person who merges changes. See [CONTRIBUTING.md](./CONTRIBUTING.md) and [GOVERNANCE.md](./GOVERNANCE.md). This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md).

## Disclaimer

This project is provided **"as is"** and is a personal/community initiative — it is **not affiliated with, endorsed by, or supported by Microsoft Corporation** or the PnP team.

## License

MIT © João Mendes — see [LICENSE](./packages/spfx-react-controls/LICENSE).
