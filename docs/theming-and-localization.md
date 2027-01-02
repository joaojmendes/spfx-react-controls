# Theming and localization

## Theming

`SPFxControlsProvider` resolves the active SharePoint theme and provides it to
every Fluent UI 9 control below it. You do not need to add a `FluentProvider`
yourself.

### How the theme is resolved

1. The provider consumes the scoped SharePoint `ThemeProvider` from
   `context.serviceScope`.
2. It uses `tryGetThemeV2()` when SharePoint supplies a Fluent UI **v9** theme.
3. When only a legacy **v8** theme is available, it converts it with
   `resolveSharePointTheme()`.
4. It subscribes to `themeChangedEvent` and updates automatically when the user
   switches between light and dark themes. The subscription is removed when the
   provider unmounts.

### Read the theme in your components

```tsx
import { useSPFxTheme } from '@spteck/spfx-react-controls';

export const ThemeAware: React.FC = () => {
  const theme = useSPFxTheme();
  if (!theme) {
    return null;
  }

  const { theme: fluentTheme, isDarkTheme, isTeamsContext } = theme;
  return (
    <div style={{ color: fluentTheme.colorNeutralForeground1 }}>
      {isDarkTheme ? 'Dark' : 'Light'}
      {isTeamsContext ? ' · Teams' : ''}
    </div>
  );
};
```

| Value | Meaning |
| --- | --- |
| `theme` | The resolved Fluent UI 9 `Theme` object. |
| `isDarkTheme` | Follows the SharePoint legacy theme's `isInverted` value. |
| `isTeamsContext` | `true` when the host exposes `context.sdks.microsoftTeams`. |

### Override the theme

Pass an explicit Fluent UI 9 theme to the provider when you need a fixed theme
(for example, a branded section):

```tsx
import { webDarkTheme } from '@fluentui/react-components';

<SPFxControlsProvider context={this.context} theme={webDarkTheme}>
  <App />
</SPFxControlsProvider>
```

### Give part of an application its own theme

Use `SPFxThemeScope` inside the provider. Everything in the scope, including its
dialogs and drawers, and `useSPFxTheme()` use the new theme. The rest keeps the
theme of the provider:

```tsx
import { SPFxThemeScope } from '@spteck/spfx-react-controls/spfx';
import { webDarkTheme } from '@fluentui/react-components';

<SPFxThemeScope theme={webDarkTheme} isDarkTheme>
  <Section />
</SPFxThemeScope>
```

### Styling rules for control authors

- Use Fluent UI `tokens` for colors, spacing, radius, and shadows. Never
  hardcode colors or pixel sizes that a token expresses.
- Every control must look correct in both the light and dark SharePoint themes.

## Localization

User-visible text comes from the library's localization namespaces with English
defaults. The library ships **46 locale bundles** and falls back to English for
any missing string.

### Automatic behavior

Controls read strings through hooks such as `useComponentStrings('kpi')`. When
no `LocalizationProvider` is present, they use the English defaults, so
localization is optional.

`SPFxControlsProvider` **wires localization for you**. It reads the SharePoint
UI language from `context.pageContext.cultureInfo` and mounts a
`LocalizationProvider` internally, so controls follow the site language exactly
like first-party web parts do — no extra setup required.

Resolution order for the active locale:

1. The `locale` prop on `SPFxControlsProvider` (explicit override)
2. `cultureInfo.currentUICultureName` — the SharePoint UI language
3. `cultureInfo.currentCultureName` — the SharePoint formatting culture
4. `navigator.language`
5. `'en'`

Right-to-left is taken from `cultureInfo.isRightToLeft` when available, and
otherwise derived from the locale (`ar`, `he`, `fa`, `ur`).

### Add a `LocalizationProvider`

You only need this when you want to control the locale yourself or override
strings. `SPFxControlsProvider` already provides one:

```tsx
import { LocalizationProvider } from '@spteck/spfx-react-controls';

<LocalizationProvider locale="pt">
  <App />
</LocalizationProvider>
```

| Prop | Type | Description |
| --- | --- | --- |
| `locale` | `string` | Locale code (for example `en`, `pt`, `pt-BR`). When omitted, it falls back to `navigator.language`, then `en`. Inside `SPFxControlsProvider` the SharePoint UI culture is used instead — see above. |
| `overrides` | `Partial<ILibraryStrings>` | String overrides with the highest priority in the merge chain. |
| `provider` | `ILocalizationProvider` | Custom provider. When omitted, a `DefaultLocalizationProvider` is created. |

The merge order is: **English defaults → locale bundle → overrides**.

### Override strings without replacing the provider

Pass `localizationOverrides` to `SPFxControlsProvider` to keep the automatic
SharePoint culture and still customize individual strings:

```tsx
<SPFxControlsProvider
  context={this.context}
  localizationOverrides={{ common: { save: 'Apply' } }}
>
  <App />
</SPFxControlsProvider>
```

### Read the resolved culture

```tsx
import { useSPFxCulture } from '@spteck/spfx-react-controls';

const culture = useSPFxCulture();
// { locale: 'pt-PT', culture: 'pt-PT', isRtl: false }
```

### Read strings in your components

```tsx
import { useStrings, useComponentStrings } from '@spteck/spfx-react-controls';

const common = useStrings().common;          // { loading, save, cancel, ... }
const kpi = useComponentStrings('kpi');      // KPI-specific strings
```

### Override a single string

```tsx
<LocalizationProvider
  locale="en"
  overrides={{ common: { save: 'Apply' } }}
>
  <App />
</LocalizationProvider>
```

### Change the locale at runtime

```tsx
import { useLocalization } from '@spteck/spfx-react-controls';

const localization = useLocalization();
await localization?.setLocale('es');
```

`isRtl` is exposed on the localization context for right-to-left locales.
