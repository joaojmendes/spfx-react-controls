# FluentUIProvider

`FluentUIProvider` is a small wrapper around Fluent UI v9's `FluentProvider` and `IdPrefixProvider`.

Use it at the root of your app when you want one component to:

- apply a Fluent UI theme
- scope generated control IDs with `applicationName`
- forward provider-level class-based styling to portal mount nodes when needed
- target a specific `Document` such as an iframe or host-managed page

Inside SPFx, `SPFxControlsProvider` already renders a `FluentUIProvider` with the resolved SharePoint theme (see [SPFx context and theme](../../spfx/README.md)), so you do not need to add another one.

## Import

```tsx
import { FluentUIProvider } from '@spteck/spfx-react-controls';
import type { IFluentUIProviderProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/fluent-ui-provider`.

## Props

### `IFluentUIProviderProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `theme` | `Theme` | Yes | `webLightTheme` at runtime when `undefined` | Fluent UI v9 theme object |
| `applicationName` | `string` | Yes | Random `fui-` ID at runtime when `undefined` | Prefix used by `IdPrefixProvider` for generated IDs |
| `targetDocument` | `Document` | No | `document` | Document where Fluent UI styles should be injected |
| `applyStylesToPortals` | `boolean` | No | `true` | Copies the provider root class-based styling to Fluent UI portal mount nodes. Theme context still flows through React portals either way |
| `className` | `string` | No | — | CSS class applied to the underlying `FluentProvider` root |
| `styles` | `React.CSSProperties` | No | — | Inline styles applied to the underlying `FluentProvider` |
| `children` | `React.ReactNode` | Yes | — | Wrapped application content |

## Usage

### Basic app root

```tsx
import * as React from 'react';
import {
  Button,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components';
import { FluentUIProvider } from '@spteck/spfx-react-controls';

export function App() {
  const [isDark, setIsDark] = React.useState(false);
  const theme = isDark ? webDarkTheme : webLightTheme;

  return (
    <FluentUIProvider
      theme={theme}
      applicationName="contoso-app"
      applyStylesToPortals={true}
      targetDocument={document}
    >
      <Button onClick={() => setIsDark((value) => !value)}>Toggle theme</Button>
    </FluentUIProvider>
  );
}
```

### With other library providers in SPFx

`SPFxControlsProvider` wraps its children in `FluentUIProvider`, so combine it with `LocalizationProvider` instead of adding `FluentUIProvider` yourself.

```tsx
import * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import {
  LocalizationProvider,
  SPFxControlsProvider,
} from '@spteck/spfx-react-controls';

export function Root({ context }: { context: BaseComponentContext }) {
  return (
    <SPFxControlsProvider context={context}>
      <LocalizationProvider locale={context.pageContext.cultureInfo.currentUICultureName}>
        <App />
      </LocalizationProvider>
    </SPFxControlsProvider>
  );
}
```

### Iframe or embedded document

```tsx
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { webLightTheme } from '@fluentui/react-components';
import { FluentUIProvider } from '@spteck/spfx-react-controls';

export function EmbeddedView() {
  const iframeRef = React.useRef<HTMLIFrameElement>(null);
  const [iframeDocument, setIframeDocument] = React.useState<Document>();

  React.useEffect(() => {
    setIframeDocument(iframeRef.current?.contentWindow?.document);
  }, []);

  return (
    <>
      <iframe ref={iframeRef} title="Embedded host" />

      {iframeDocument &&
        ReactDOM.createPortal(
          <FluentUIProvider
            theme={webLightTheme}
            applicationName="embedded-view"
            targetDocument={iframeDocument}
            applyStylesToPortals={true}
          >
            <EmbeddedApp />
          </FluentUIProvider>,
          iframeDocument.body
        )}
    </>
  );
}
```

## Notes

- `FluentUIProvider` is the recommended top-level provider for showcase apps and embedded hosts outside SPFx.
- `applicationName` should stay stable for the lifetime of the app. Do not start it with a digit; Fluent UI uses it to build CSS class selectors.
- `applyStylesToPortals` is most useful when the provider root sets `className`-based styling or CSS variables that portal DOM should inherit.
- Fluent UI theme context still flows through React portals, so Fluent components remain themed even when `applyStylesToPortals` is off.
- Use `targetDocument` when rendering into an iframe, popup window, or host document that is not the main page document.
