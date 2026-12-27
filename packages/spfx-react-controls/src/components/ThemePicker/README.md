# ThemePicker

Independent, fully controlled single-select theme picker built on the generic
`ItemPicker` in tree mode. Offers the theme sources of the shared theme
foundation — Follow host, Fluent default, the curated catalog, consumer-provided
themes and editor-created custom themes — and emits a typed
`IThemeSelection`. It never previews, persists, or applies a theme as a side
effect of selection.

## Import

```tsx
import { ThemePicker, type IThemeSelection } from '@spteck/spfx-react-controls/theme-picker';
```

The `theme-picker` entry point also re-exports the shared theme foundation
(`resolveTheme`, `generateBrandRamp`, `duplicateTheme`,
`validateThemeConfiguration`, `THEME_MANAGER_PRESETS` and the theme types) so
consumers can type and resolve selections without importing ThemeManager.

## Usage

```tsx
const [selection, setSelection] = React.useState<IThemeSelection | undefined>({
  source: 'preset',
  themeId: 'ocean',
  appearance: 'light',
});

<ThemePicker value={selection} onChange={setSelection} width="100%" />;
```

## Props

### `IThemePickerProps`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `IThemeSelection` | — | Controlled selection; omit for the placeholder state |
| `onChange` | `(selection: IThemeSelection \| undefined) => void` | — | Fired on selection change; `undefined` only when `allowClear` |
| `providedThemes` | `readonly IThemeDefinition[]` | frozen curated catalog | Consumer catalog rendered in a "Provided themes" group |
| `customThemes` | `readonly IThemeDefinition[]` | — | Editor-created themes rendered in a "Custom themes" group; always listed, including read-only |
| `includeHostSource` | `boolean` | `true` | Offer the "Follow host" source option |
| `includeDefaultSource` | `boolean` | `true` | Offer the "Fluent default" source option |
| `allowClear` | `boolean` | `false` | Removing the selected tag clears the selection (`onChange(undefined)`) |
| `disabled` | `boolean` | `false` | Read-only presentation |
| `width` | `string \| number` | — | CSS width of the picker root |
| `className` | `string` | — | Additional class on the picker root |
| `ariaLabel` | `string` | localized | Accessible name of the search input |
| `placeholder` | `string` | localized | Input placeholder text |
| `noResultsMessage` | `string` | localized | Message when the search matches nothing |

## Selection contract

`IThemeSelection` is a discriminated union:

```ts
{ source: 'host' }
| { source: 'default'; appearance: IThemeAppearance }
| { source: 'preset'; themeId: string; appearance: IThemeAppearance }
| { source: 'custom'; themeId: string; appearance: IThemeAppearance }
```

Picking a theme preserves the previous appearance (or defaults to `light` when
coming from `host`); the appearance itself is managed by the host (see
`ThemeManager`).

## Accessibility and behavior

- Tree-mode `ItemPicker`: grouped options with keyboard navigation, search with
  debounce, and palette swatch media on every theme option.
- Dropdown, groups, and the empty state render in a portal.
- All strings come from the `themeManager` localization namespace (47 locales).

## See also

- [`ThemeManager`](../ThemeManager/README.md) — composed configuration manager
  built on this picker.