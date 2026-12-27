# ThemeManager

Controlled theme configuration on a serializable theme contract
(`IThemeConfiguration`). Composes the independent
[`ThemePicker`](../ThemePicker/README.md) with appearance (light / dark /
system / host) and canvas (neutral / brand) controls, a live preview rendered
under a nested Fluent provider, and a custom-theme authoring section (create,
duplicate, delete, import, export). Fully controlled: the host owns the draft
and the Save/Cancel semantics; every interaction emits a new draft through
`onChange` and nothing is ever persisted by the component.

## Import

```tsx
import { ThemeManager, type IThemeConfiguration } from '@spteck/spfx-react-controls/theme-manager';
```

## Usage

```tsx
const [draft, setDraft] = React.useState<IThemeConfiguration>(initial);
const [applied, setApplied] = React.useState<IThemeConfiguration>(initial);

<ThemeManager value={draft} canEdit onChange={setDraft} hostTheme={hostTheme} />;
// Host owns Apply/Cancel:
// Apply  → setApplied(draft); Cancel → setDraft(applied)
```

## Props

### `IThemeManagerProps`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `IThemeConfiguration` | **Required** | Current draft (or published) configuration |
| `canEdit` | `boolean` | **Required** | `false` renders the read-only viewer state |
| `hostTheme` | `Theme` | — | Host-resolved palette for "Follow SharePoint" and preview |
| `hostIsDark` | `boolean` | — | Host dark/inverted state when the host knows it |
| `onChange` | `(draft: IThemeConfiguration) => void` | **Required** | Emits a new draft on every selection/appearance/canvas change |
| `previewAppearance` | `IThemeAppearance` | — | Appearance override used by the live preview only (never commits) |
| `providedThemes` | `readonly IThemeDefinition[]` | frozen curated catalog | Consumer catalog for the picker and preset resolution |
| `renderPreview` | `() => ReactNode` | built-in sample | Host-supplied preview content; still themed by the resolved preview |

## Behavior

- **Appearance and canvas are independent draft fields.** Switching the canvas
  never resets the appearance, and vice versa. Selecting the `host` source
  disables the brand canvas variants (the host palette has none).
- **Live preview** renders a real SPTECK composition under a nested provider
  resolved from the draft (or `previewAppearance`). A banner marks a
  non-committed preview appearance; previews never emit drafts.
- **Read-only mode** (`canEdit: false`) disables all inputs, hides mutation
  UI, and keeps the active selection — including custom themes — visible.
- **Custom themes** (edit mode only):
  - *New theme* opens a local authoring dialog (name, id, brand color) — no
    external link.
  - *Duplicate* preserves the exact ramp and surfaces objects (no
    regeneration from the primary color).
  - *Delete* confirms first; deleting the active theme offers an explicit
    replacement with Fluent Light defaults.
  - *Import* validates JSON, enforces a size limit before reading, merges a
    single theme directly, and asks for an explicit merge-vs-restore decision
    for full configurations. Colliding ids import as copies, never overwrite.
  - *Export* downloads the serializable configuration.
- All strings come from the `themeManager` localization namespace (47 locales).

## See also

- [`ThemePicker`](../ThemePicker/README.md) — the independent selection control.
- Theming and localization guide: `docs/theming-and-localization.md`.