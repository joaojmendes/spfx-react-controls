# Getting started

`@spteck/spfx-react-controls` is a React control library built **exclusively for
the SharePoint Framework (SPFx)**. It targets **SPFx 1.24.2** (the first SPFx
release line with React 18) and **Fluent UI 9**.

Unlike universal control libraries, it has **no adapter and no abstraction
layer**: controls consume the SPFx `BaseComponentContext` directly and call
`msGraphClientFactory`, `aadTokenProviderFactory`, `spHttpClient`, and
`pageContext` themselves.

## Prerequisites

| Requirement | Version |
| --- | --- |
| SharePoint Framework | 1.24.2 |
| React / React DOM | 18 |
| Fluent UI React Components | 9 |
| Node.js | 20.19+ or 22.12+ |

Create or upgrade your SPFx project with the matching generator:

```console
npm install @microsoft/generator-sharepoint@1.24.2 --global
```

## Install

```console
npm install @spteck/spfx-react-controls
```

The library declares these as **peer dependencies**, so your SPFx project
provides them and they are never bundled twice:

- `react@18`, `react-dom@18`
- `@microsoft/sp-component-base`, `@microsoft/sp-core-library`,
  `@microsoft/sp-http`, `@microsoft/sp-page-context`
- `@fluentui/react-components`, `@fluentui/react`, `@fluentui/react-tabster`
- `tabster`, `@svar-ui/react-gantt`

## Wrap your web part in `SPFxControlsProvider`

Render the provider **once** at the root of your React tree and pass the SPFx
context. Every control below it reads the context automatically through
`useSPFxContext()`.

```tsx
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { SPFxControlsProvider, UserCard } from '@spteck/spfx-react-controls';

export default class MyWebPart extends BaseClientSideWebPart<Record<string, unknown>> {
  private _root: Root | undefined;

  public render(): void {
    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(
      <SPFxControlsProvider context={this.context}>
        <UserCard userId={this.context.pageContext.user.loginName} />
      </SPFxControlsProvider>,
    );
  }

  protected onDispose(): void {
    this._root?.unmount();
    this._root = undefined;
  }
}
```

> **React 18 root API.** Create the root once and reuse it across `render()`
> calls. Do not call `ReactDom.render` (React 17 API) or create a new root on
> every render.

### Provider props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | **Required.** The SPFx context from your web part, extension, or form customizer. |
| `theme` | `Theme` | resolved from SPFx | Explicit Fluent UI 9 theme override. When omitted, the provider resolves the SharePoint theme. |
| `applicationName` | `string` | `context.manifest.id` | Prefix for Fluent UI generated IDs. Keep it unique per web part instance. |
| `applyStylesToPortals` | `boolean` | `true` | Applies Fluent styles to React portals (dialogs, drawers, popups). |
| `locale` | `string` | `cultureInfo.currentUICultureName` | Explicit locale override. When omitted, the provider follows the SharePoint UI language automatically. |
| `localizationOverrides` | `Partial<ILibraryStrings>` | — | String overrides applied on top of the resolved locale bundle. |

The provider keeps the **original** SPFx context reference — it does not clone
or reconstruct it. It also mounts a `LocalizationProvider` for you, so controls
follow the SharePoint UI language out of the box. See
[Theming and localization](./theming-and-localization.md) for how the theme and
culture are resolved.

## Use the SPFx context in your own components

```tsx
import { useSPFxContext } from '@spteck/spfx-react-controls';

export const WebTitle: React.FC = () => {
  const context = useSPFxContext();
  return <span>{context?.pageContext.web.title}</span>;
};
```

Controls that load data also accept an optional `context` prop, so you can use
them without the provider when you pass the context explicitly.

## Focused entry points

Every control is available from the package root, and most also have a focused
entry point so you only pull in what you import:

```tsx
import { FolderPicker } from '@spteck/spfx-react-controls/folder-picker';
import { QRCode } from '@spteck/spfx-react-controls/qr-code';
import { SPFxControlsProvider } from '@spteck/spfx-react-controls/spfx';
```

## Next steps

- Browse the [control catalog](./control-catalog.md) to find a control.
- Read [Theming and localization](./theming-and-localization.md) to match
  SharePoint themes and translate strings.
- Open the browser showcase (`npm run dev` in the repository) to see every
  control with live examples and copy-ready code.
