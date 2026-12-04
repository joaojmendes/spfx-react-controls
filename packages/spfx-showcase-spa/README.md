# SPFx React Controls Showcase SPA

The complete [`spfx-react-controls-web`](../spfx-react-controls-web) showcase
hosted inside a full-width SharePoint Framework 1.24.2 web part.

Both applications mount the same exported `ShowcaseApp`, so the navigation,
component catalog, documentation pages, examples, responsive shell, route set,
and light/dark theme toggle have a single implementation.

## Architecture

- **Shared UI:** `spfx-react-controls-web` builds `dist-library/ShowcaseApp.mjs`.
- **SPFx host:** this package supplies the SPFx context through
  `SPFxControlsProvider`.
- **Routing:** `HashRouter` keeps showcase routes inside one SharePoint page.
- **Hosting:** the manifest supports `SharePointWebPart`, `SharePointFullPage`,
  and full-bleed sections.
- **Viewport:** the host measures the space below the SharePoint chrome, locks
  the outer page scroll, and leaves one themed scrollbar inside the showcase.
- **Theme:** the SPA consumes the active theme from `SPFxControlsProvider`.
  The SharePoint host does not use the web showcase's local light/dark override.
- **Isolation:** this project intentionally has its own `node_modules` and
  `package-lock.json`, matching the SPFx Heft/webpack requirement used by the
  existing `spfx-showcase-webpart` project.

## Prerequisites

- Node.js 22.14+
- npm
- A Microsoft 365 developer tenant
- The root monorepo dependencies installed

## Install

From the repository root:

```console
npm install
npm install --prefix packages/spfx-showcase-spa
```

## Develop

From the repository root:

```console
npm run dev:spa
```

The command first builds the shared showcase library, then starts the SPFx
development server on **https://localhost:4321**. Stop any existing SPFx dev
server on 4321 before starting it; SPFx's dev manifest generator is not reliable
with a custom secondary port.

Open the hosted workbench:

```text
https://<tenant>.sharepoint.com/_layouts/15/workbench.aspx?debugManifestsFile=https%3A%2F%2Flocalhost%3A4321%2Ftemp%2Fbuild%2Fmanifests.js&debug=true&noredir=true
```

Add **React Controls Full-page Showcase** to the page. For the intended layout,
use a full-width section and keep the showcase as the only web part on the
page.

## Build

```console
npm run build:spa
```

The command:

1. Rebuilds `spfx-react-controls-web/dist-library`.
2. Runs the SPFx TypeScript, lint, webpack, and test pipeline.
3. Creates the production package at:

```text
packages/spfx-showcase-spa/sharepoint/solution/spfx-showcase-spa.sppkg
```

The SPA scripts allocate an 8 GB Node heap because the complete showcase and
its dependencies are intentionally bundled into one deployable SPFx package.

Focused commands:

```console
npm run build:dev --prefix packages/spfx-showcase-spa
npm run type-check --prefix packages/spfx-showcase-spa
npm run lint --prefix packages/spfx-showcase-spa
```

## Deploy

1. Upload `sharepoint/solution/spfx-showcase-spa.sppkg` to the tenant or site
   collection App Catalog.
2. Deploy the package with its client-side assets included.
3. Add the app to the target site.
4. Create a modern site page.
5. Add a **Full-width section** and choose **React Controls Full-page
   Showcase**.

The live PeoplePicker example uses the Microsoft Graph `User.Read.All`
permission requested in the solution package. Approve that request in
SharePoint before using the live directory example.

The web part is also declared for the `SharePointFullPage` host, so it can be
used by SharePoint full-page application experiences where enabled.

## Updating the showcase

Make UI, route, and sample changes in
[`spfx-react-controls-web/src/showcase`](../spfx-react-controls-web/src/showcase).
Do not copy showcase pages into this package. The SPFx build consumes them from
the shared library output.
