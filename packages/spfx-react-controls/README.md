# @spteck/spfx-react-controls

React controls built **exclusively for the SharePoint Framework (SPFx)**, targeting **SPFx 1.24.2** — the first SPFx release line with **React 18** support out of the box. Built on **Fluent UI 9**.

> ℹ️ **SPFx 1.24 is generally available.** Install the generator with `npm install @microsoft/generator-sharepoint@1.24.2 --global`.

## Why a separate library?

The universal [`@spteck/react-controls-v2`](https://www.npmjs.com/package/@spteck/react-controls-v2) library works across Vite, Next.js and SPFx, so it needs an abstraction layer (`IApplicationContext`) plus a separate SPFx adapter package. **This library removes all of that.**

- ✅ **No adapter, no abstraction layer** — controls consume the SPFx [`BaseComponentContext`](https://learn.microsoft.com/en-us/javascript/api/@microsoft/sp-component-base/basecomponentcontext) directly
- ✅ **React 18 only** — designed for SPFx 1.24's React 18 runtime
- ✅ **All the controls** — data grids, calendars, adaptive cards, KPIs, charts, maps, rich text editor, and more (AI chat/assistant controls are planned for a future release)
- ✅ **SPFx-native services** — `msGraphClientFactory`, `aadTokenProviderFactory`, `spHttpClient`, `pageContext`, and browser-native IndexedDB/storage APIs used directly

## Installation

```console
npm install @spteck/spfx-react-controls
```

Peer dependencies (provided by your SPFx project): `react@18`, `react-dom@18`, `@microsoft/sp-component-base`, `@microsoft/sp-core-library`, `@microsoft/sp-http`, `@microsoft/sp-page-context`, `@fluentui/react-components`.

## Getting started

Wrap your web part (or extension) render tree once with `SPFxControlsProvider`, passing the SPFx context:

```tsx
import * as React from 'react';
import * as ReactDom from 'react-dom';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { SPFxControlsProvider, UserCard } from '@spteck/spfx-react-controls';

export default class MyWebPart extends BaseClientSideWebPart<Record<string, unknown>> {
  public render(): void {
    ReactDom.unmountComponentAtNode(this.domElement); // cleanup from React 17-era renders

    const root = ReactDom.createRoot(this.domElement); // React 18 root API
    root.render(
      <SPFxControlsProvider context={this.context}>
        <UserCard userId={this.context.pageContext.user.loginName} />
      </SPFxControlsProvider>,
    );
  }
}
```

That's it — every control below the provider reads the SPFx context automatically.

`SPFxControlsProvider` keeps the original SPFx context reference. It consumes the
scoped SPFx `ThemeProvider`, uses `themeV2` when SharePoint supplies a Fluent UI v9
theme, converts the legacy v8 theme when necessary, and updates automatically when
`themeChangedEvent` fires.
 
## Documentation

- Full control catalog, props tables and per-control samples live in the `src/components/<Control>/README.md` files.
- `SPFxControlsProvider`, theme handling, and `useSPFxContext` documentation: `src/spfx/README.md`.

## Roadmap

- [x] Project scaffold (SPFx 1.24 / React 18 / Fluent UI 9)
- [x] Port all controls to `BaseComponentContext` — no adapter, no abstraction layer
- [ ] PnP Community release

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md).

## Disclaimer

This project is provided **"as is"** and is a personal/community initiative — it is **not affiliated with, endorsed by, or supported by Microsoft Corporation** or the PnP team.

## License

MIT © João Mendes — see [LICENSE](./LICENSE).
