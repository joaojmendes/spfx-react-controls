# Documentation

Guides for using `@spteck/spfx-react-controls` in a SharePoint Framework project,
and for contributing to the library.

## For consumers

Start here if you are building an SPFx web part, extension, or form customizer
and want to use the controls.

| Guide | What it covers |
| --- | --- |
| [Getting started](./getting-started.md) | Install the package, wrap your web part in `SPFxControlsProvider`, and render your first control. |
| [Control catalog](./control-catalog.md) | Every exported control and hook, grouped by category, with a link to its full documentation. |
| [Theming and localization](./theming-and-localization.md) | How SharePoint themes are resolved, and how to localize and override strings. |

Each control also has its own `README.md` with a description, features, usage
examples, requirements (permissions, provider, external services), and a props
table. See the [control catalog](./control-catalog.md) for links.

## For maintainers and contributors

| Guide | What it covers |
| --- | --- |
| [Contributing](../CONTRIBUTING.md) | How to propose, build, test, and submit a change. |
| [Governance](../GOVERNANCE.md) | How decisions are made and who reviews and merges. |
| [Releasing](./maintainers/releasing.md) | Versioning, changelog, and the npm publish flow. |
| [Repository settings](./maintainers/repository-settings.md) | Branch protection, required checks, and CODEOWNERS. |
| [Security policy](../SECURITY.md) | How to report a vulnerability. |
| [Support](../SUPPORT.md) | Where to ask questions and report problems. |

## Showcase applications

The repository ships two showcases that render every control with live examples
and copy-ready code:

- **Browser showcase** — `packages/spfx-react-controls-web`, a Vite + React 18
  app. Run `npm run dev` from the repository root.
- **SPFx showcases** — `packages/spfx-showcase-spa` (full-page) and
  `packages/spfx-showcase-webpart` (SharePoint and Graph data). See their
  READMEs for setup.
