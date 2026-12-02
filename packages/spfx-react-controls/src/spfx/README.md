# SPFx context and theme

`SPFxControlsProvider` receives the existing SPFx `BaseComponentContext` and makes
that same object reference available to controls. It does not adapt, clone, or
reconstruct the SPFx context.

```tsx
<SPFxControlsProvider context={this.context}>
  <App />
</SPFxControlsProvider>
```

Controls can consume the context and call SPFx services directly:

```tsx
const context = useSPFxContext();

const graphClient = await context?.msGraphClientFactory.getClient('3');
const tokenProvider = await context?.aadTokenProviderFactory.getTokenProvider();
const response = await context?.spHttpClient.get(
  endpoint,
  SPHttpClient.configurations.v1,
);
```

## Theme resolution

The provider consumes the scoped SharePoint `ThemeProvider` from
`context.serviceScope`. It uses `tryGetThemeV2()` when a Fluent UI v9 theme is
available and converts `tryGetTheme()` from v8 when it is not. It subscribes to
`themeChangedEvent` and removes the subscription when the React provider unmounts.

The resolved values are available through `useSPFxTheme()`:

```tsx
const { theme, isDarkTheme, isTeamsContext } = useSPFxTheme()!;
```

`isDarkTheme` follows the SharePoint legacy theme's `isInverted` value, while
`isTeamsContext` reflects `context.sdks.microsoftTeams` when the host context
exposes that SDK.

## Culture resolution

The provider also reads the SharePoint UI language from
`context.pageContext.cultureInfo` and mounts a `LocalizationProvider` for you, so
every control follows the site language automatically — the same way first-party
web parts do. No extra setup is required.

Resolution order for the active locale:

1. The `locale` prop on `SPFxControlsProvider` (explicit override)
2. `cultureInfo.currentUICultureName` — the SharePoint UI language
3. `cultureInfo.currentCultureName` — the SharePoint formatting culture
4. `navigator.language`
5. `'en'`

Right-to-left is taken from `cultureInfo.isRightToLeft` when available, and
otherwise derived from the locale (`ar`, `he`, `fa`, `ur`).

```tsx
<SPFxControlsProvider
  context={this.context}
  localizationOverrides={{ common: { save: 'Apply' } }}
>
  <App />
</SPFxControlsProvider>
```

Read the resolved culture anywhere below the provider:

```tsx
const culture = useSPFxCulture();
// { locale: 'pt-PT', culture: 'pt-PT', isRtl: false }
```

`resolveSPFxCulture(cultureInfo, localeOverride?)` is exported as a pure helper
when you need the same resolution logic outside React.
