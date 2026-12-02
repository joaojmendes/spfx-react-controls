# spfx-react-controls-web

Standalone Vite + React 18 browser showcase for [`@spteck/spfx-react-controls`](../spfx-react-controls).

This package is part of the `spfx-react-controls` monorepo and is installed through npm workspaces — there is no separate `npm install` step.

## Development

From the repository root:

```console
npm install
npm run dev
```

The showcase consumes the library's **built** output (`packages/spfx-react-controls/dist`). After changing library source, rebuild it:

```console
npm run build:lib
```

## Production

```console
npm run build:web
npm run preview --workspace spfx-react-controls-web
```

The web app uses `HashRouter`, so every route works on static hosting without server rewrite rules.

## Host Boundary

The web app uses `FluentUIProvider` and follows the browser's light or dark color preference. Authenticated SharePoint examples are intentionally excluded because they require a real `BaseComponentContext`, Graph client factory, and Aad token provider.

Vite replaces the library's optional SPFx theme and logging modules with browser equivalents (`src/compat/`). It does not provide fake authentication or SharePoint data.
