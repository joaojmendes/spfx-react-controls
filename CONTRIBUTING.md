# Contributing

Thank you for helping improve `@spteck/spfx-react-controls`. Anyone can open
issues and pull requests. The maintainer, [@joaojmendes](https://github.com/joaojmendes),
reviews every pull request and is the only person who merges changes. See
[GOVERNANCE.md](./GOVERNANCE.md) for how decisions are made.

All pull requests target the **`dev`** branch. `main` holds released code only.

By participating, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Contents

- [Before you start](#before-you-start)
- [Development environment](#development-environment)
- [Repository layout](#repository-layout)
- [Workflow](#workflow)
- [Coding standards](#coding-standards)
- [Tests](#tests)
- [Documentation](#documentation)
- [Changelog](#changelog)
- [Adding a new control](#adding-a-new-control)
- [Pull request review](#pull-request-review)
- [License](#license)

## Before you start

| Change | What to do first |
| --- | --- |
| Typo, broken link, small documentation fix | Open a pull request directly. |
| Bug fix | Open a [bug report](https://github.com/joaojmendes/spfx-react-controls/issues/new?template=bug_report.yml), or reference an existing one. |
| New feature for an existing control | Open a [feature request](https://github.com/joaojmendes/spfx-react-controls/issues/new?template=feature_request.yml) and wait for the maintainer's approval. |
| New control | Open a [new control proposal](https://github.com/joaojmendes/spfx-react-controls/issues/new?template=new_control.yml) and wait for the maintainer's approval. |
| New runtime dependency, breaking change, build or CI change | Discuss it in an issue first. |
| Security vulnerability | Report it privately. See [SECURITY.md](./SECURITY.md). |

Pull requests for features or controls that were not approved in an issue are
closed, however good the code is. This protects your time.

## Development environment

- Node.js **22.14 or later** within the 22.x line (required by the SPFx 1.24 showcase).
- npm 10 or later.
- Git.
- Optional: a Microsoft 365 developer tenant to test controls that read
  SharePoint or Microsoft Graph data.

```console
git clone https://github.com/<your-account>/spfx-react-controls.git
cd spfx-react-controls
npm install
npm run verify
```

`npm run verify` runs the same checks as the library and web jobs in CI:
type checking, linting, the unit tests, the library build, and the web
showcase build.

The two SPFx showcase projects keep their own `node_modules` because the SPFx
Heft and webpack toolchain cannot share the hoisted workspace tree. Install
them only when you work on them:

```console
npm install --prefix packages/spfx-showcase-spa
```

## Repository layout

```text
packages/
  spfx-react-controls/        The npm library
    src/components/<Control>/ One folder per control: component, props, styles, tests, README
    src/hooks/                Public hooks
    src/localization/         Strings, LocalizationProvider, and 46 locale bundles
    src/spfx/                 SPFxControlsProvider, useSPFxContext, theme resolution
    src/<control-name>.ts     Focused entry point for each control
    CHANGELOG.md
  spfx-react-controls-web/    Vite showcase. Also builds the shared app used by the SPA
  spfx-showcase-spa/          Full-page SPFx web part that hosts the showcase (isolated install)
  spfx-showcase-webpart/      SPFx web part that demonstrates SharePoint and Graph controls (isolated install)
docs/                         Consumer guides and maintainer guides
```

### Useful commands

Run these from the repository root.

| Command | Description |
| --- | --- |
| `npm run verify` | Everything CI checks for the library and the web showcase. |
| `npm run build:lib` | Build the library. The showcases consume its `dist` output. |
| `npm run dev` | Start the web showcase at <http://localhost:5173>. |
| `npm run dev:lib` | Rebuild the library on every change. Run it next to `npm run dev`. |
| `npm run test` | Run the unit tests in watch mode. |
| `npm run build:spa` | Build the full-page SPFx showcase package. |
| `npm run dev:spa` | Serve the full-page showcase for the hosted workbench on port 4321. |

The web showcase imports the library from its built `dist` folder. After you
change library code, run `npm run build:lib` (or keep `npm run dev:lib`
running) before you check the showcase.

## Workflow

This repository uses a two-branch model:

| Branch | Purpose |
| --- | --- |
| `dev` | Active development. **All pull requests target `dev`.** |
| `main` | Released code only. Always matches the latest published version. |

1. Fork the repository and create a branch from **`dev`**:
   `fix/folderpicker-root-site`, `feat/itempicker-tree-mode`, or `docs/getting-started`.
2. Keep the pull request focused on one control or one fix. Do not mix
   refactoring, formatting, or dependency updates with your change.
3. Write clear commit messages in the imperative mood, for example
   `FolderPicker: load root folders on the site root web`.
4. Run `npm run verify` and fix every error before you push.
5. Open the pull request against **`dev`** and complete the template.
6. Keep your branch up to date with `dev`. The maintainer squashes the
   commits when merging.

The maintainer promotes `dev` to `main` when cutting a release. You never open
a pull request against `main` yourself — see
[docs/maintainers/releasing.md](./docs/maintainers/releasing.md).

## Coding standards

The library targets **SPFx 1.24.2, React 18, and Fluent UI 9**. Keep the code
simple: small components and hooks that each do one thing.

### Architecture

- Controls read the SPFx context through `useSPFxContext()` or accept a
  `context` prop. Do not add adapter or abstraction layers.
- `@microsoft/sp-*` packages, React, and Fluent UI are peer dependencies. Never
  bundle them.
- Put data loading and state in custom hooks (`use<Control>Data.ts`) and keep
  components focused on rendering.
- Do not add runtime dependencies without agreeing it in an issue first.
- Do not load scripts from a CDN or inject inline scripts. SharePoint Online
  enforces a Content Security Policy that blocks scripts from untrusted
  sources. Images, styles, and API calls are fine.

### TypeScript

- No `any`. No casts without a comment that explains why.
- Explicit return types on exported functions and hooks.
- Every public prop and export has JSDoc.
- Use named constants instead of magic numbers and strings.
- Remove unused code, imports, and commented-out code.

### React and Fluent UI

- Function components and hooks only.
- Lay out with the library's `Stack` (and `Grid`) instead of raw `div` elements.
- Render text with `TypographyControl` instead of raw `span` or `p` elements.
- Use Fluent UI `tokens` for colors, spacing, radius, and shadows. Never
  hardcode colors or pixel sizes that a token expresses.
- Style with `@emotion/css` in a `use<Control>Styles.ts` hook. When you
  override a property that Fluent UI sets itself (such as table layout, cell
  padding, or cursor), wrap it in `"&&"` so it wins regardless of style order.
- Support keyboard use and screen readers: real buttons, labels, and ARIA
  attributes.
- Every control must look right in the light and dark SharePoint themes.

### Localization

User-visible text comes from the control's localization namespace
(`src/localization`) with English defaults, and can be overridden through a
`strings` prop where the control offers one. Do not hardcode English text in
components.

### Folder structure for a control

```text
src/components/<Control>/
  <Control>.tsx                The component
  I<Control>Props.ts           Public props and types, with JSDoc
  use<Control>Styles.ts        Emotion styles that use Fluent UI tokens
  use<Control>Data.ts          Data loading (when the control loads data)
  <Control>.constants.ts       Named constants (optional)
  <Control>.utils.ts           Pure helpers (optional)
  <Control>.test.tsx           Unit tests
  README.md                    Documentation
  index.ts                     Public exports
```

## Tests

- Tests use [Vitest](https://vitest.dev) with `happy-dom` and live next to the
  code they test.
- Tests must not need a SharePoint tenant. Mock `msGraphClientFactory`,
  `spHttpClient`, and other SPFx services.
- Add tests for the behavior you add or fix: a few focused cases that fail
  without your change. Do not test implementation details, constants, or
  framework behavior.
- Run one folder while you work:
  `npm run test --workspace @spteck/spfx-react-controls -- src/components/FolderPicker`.

## Documentation

- Every control has a `README.md` in its folder with a description, features,
  usage examples, requirements (permissions, provider, external services), and
  a props table. Update it in the same pull request as the code.
- Guides for consumers live in [docs](./docs/README.md). Update them when you
  change how the library is installed, configured, or used.
- Document only what the code does. Every prop, type, and default in the
  README must match the source.

## Changelog

Add an entry under `## [Unreleased]` in
[packages/spfx-react-controls/CHANGELOG.md](./packages/spfx-react-controls/CHANGELOG.md),
in the right section (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`,
`Security`). Start with the control name, and describe the change from the
consumer's point of view:

```markdown
- `FolderPicker`: root sites now show their folders. The picker no longer trims the `/` web URL.
```

Documentation-only and CI-only changes do not need an entry. See
[Releasing](./docs/maintainers/releasing.md) for how versions are chosen.

## Adding a new control

After the proposal is approved:

1. Create `src/components/<Control>/` with the files listed above.
2. Export it from `src/components/index.ts` and `src/index.ts`.
3. Add a focused entry point `src/<control-name>.ts` that contains
   `export * from './components/<Control>';`.
4. Add the localization namespace with English defaults when the control has
   user-visible text.
5. Write the tests and the README.
6. Add a showcase page. See
   [Showcase structure](./packages/spfx-react-controls-web/src/showcase/README.md).
7. Add the changelog entry.

## Pull request review

- CI must pass: type checking, linting, tests, and builds of the library and
  the showcases.
- The maintainer reviews every pull request. Only the maintainer can merge.
  Approvals from other people are welcome feedback but do not count toward
  merging.
- Expect questions and change requests. Reply in the conversation and push
  new commits to the same branch.
- Pull requests without activity for 30 days after a change request may be
  closed. You can reopen them when you continue.
- Reviews happen on a best-effort basis. There is no guaranteed response time.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](./LICENSE).
