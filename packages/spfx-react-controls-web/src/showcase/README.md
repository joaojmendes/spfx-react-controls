# Showcase structure

The showcase uses one organization pattern for every control and hook.

The browser app and the SPFx full-page web part both mount
[`ShowcaseApp`](../ShowcaseApp.tsx). Route, shell, sample, theme, and
navigation changes stay in this package and are consumed by
`spfx-showcase-spa` through the `spfx-react-controls-web/spa` library entry.
Do not copy showcase pages into the SPFx project.

```text
showcase/
  components/        Shared showcase UI and reusable showcase hooks
  data/              Fixtures, property metadata, and code-sample data
  pages/             Route modules and navigation pages
  samples/<name>/    Runnable examples for one control or hook
```

## Rules

- Put control-specific implementations in `samples/<name>/`.
- Keep route modules in `pages/` as named re-exports or lightweight compositions of granular samples.
- Put reusable showcase UI and hooks in `components/`.
- Put non-component fixtures and metadata in `data/`.
- Co-locate page-private styles and helpers with their sample family.
- Do not import from `pages/` inside `samples/`.
- Preserve named `*Showcase` exports because `App.tsx` uses them as route contracts.
- When the Code tab must show the exact runnable source, co-locate the generated `.tsx.raw` file with its sample.

## Add a control

> **Not yet implemented.** The `showcase:add` generator described below is not
> present in this repository. Until it lands, add the sample, page facade, and
> route by hand following the conventions above.

After exporting and building a new library control, refresh the local dependency and run:

```bash
npm install
npm run showcase:add -- NewControl
```

The generator accepts the exported PascalCase control name and automatically:

- builds and refreshes the local `file:` library dependency;
- validates that the package exports a React component;
- creates its sample, Code-tab source, and page facade;
- derives starter values for required props from the TypeScript declaration;
- adds the route and the shared Home/navigation category entry;
- refuses to overwrite an existing showcase.

Preview the operation without changing files with:

```bash
npm run showcase:add -- NewControl --dry-run
```

Pass `--skip-library-build` only when the installed package is already current. Run `npm run build` after generation. Replace synthesized starter values with realistic domain data when a control requires complex models or callbacks.
