# Placeholder

A modern Fluent UI 9 empty state that shows a web part or section still has to
be configured — the Fluent 2 evolution of the classic PnP
[`Placeholder`](https://pnp.github.io/sp-dev-fx-controls-react/controls/Placeholder/)
control. It keeps the same prop surface (`iconName`, `iconText`, `description`,
`buttonLabel`, `hideButton`, `onConfigure`, `contentClassName`) so upgrading is
a drop-in, and adds variants, sizes, `badge`/`footer` slots, a gradient icon
tile with sparkle accents, decorative brand orbs and an entrance animation —
all driven by Fluent UI 9 design tokens so it follows the active SharePoint
theme. The surface stays flat: no outline and no hover elevation.

Composed from the library's own controls: [`Stack`](../stack/README.md),
[`TypographyControl`](../typographyControl/README.md) and
[`CustomTooltip`](../CustomTooltip/README.md).

## Import

```tsx
import { Placeholder } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/placeholder`.

## Props

### IPlaceholderProps (extends `React.HTMLAttributes<HTMLDivElement>`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `React.ReactNode` | — | Preferred icon: any React node (Fluent UI 9 icon, image, emoji…). Takes precedence over `iconName`. |
| `iconName` | `string` | — | PnP-style Office UI Fabric icon name (`'Edit'`, `'Settings'`, `'Page'`, `'Add'`, `'Tune'`, `'Build'`, …). Resolved through a curated map to Fluent UI 9 icons; unknown names fall back to `Settings`. |
| `iconText` | `React.ReactNode` | — (required) | Heading text displayed next to the icon. |
| `description` | `React.ReactNode` | — | Text description under the heading. |
| `badge` | `React.ReactNode` | — | Badge in the top-right corner, e.g. `'Not configured'` or `'Beta'`. |
| `buttonLabel` | `string` | localized `'Configure'` | Label of the configure button. |
| `onConfigure` | `() => void` | — | Handler invoked on click — typically opens the web part property pane. |
| `hideButton` | `boolean` | `false` | Hide the configure button entirely (e.g. in read mode). |
| `contentClassName` | `string` | — | Additional class applied to the content zone. |
| `variant` | `'default' \| 'centered' \| 'compact'` | `'default'` | Layout variant. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Density preset (padding, icon tile, icon and gap). |
| `animate` | `boolean` | `true` | Play the fade + slide entrance animation (`prefers-reduced-motion` is respected). |
| `children` | `React.ReactNode` | — | Extra content inside the content zone, under the description. |
| `footer` | `React.ReactNode` | — | Extra actions/content next to the configure button. |

## Examples

### Classic — configure your web part (PnP-compatible)

```tsx
import { Placeholder } from '@spteck/spfx-react-controls';

<Placeholder
  iconName="Edit"
  iconText="Configure your web part"
  description="Please configure the web part."
  buttonLabel="Configure"
  onConfigure={() => this.props.context.propertyPane.open()}
/>;
```

Hiding the button when the page is in read mode:

```tsx
<Placeholder
  iconName="Edit"
  iconText="Configure your web part"
  description="Please configure the web part."
  buttonLabel="Configure"
  hideButton={this.props.displayMode === DisplayMode.Read}
  onConfigure={() => this.props.context.propertyPane.open()}
/>;
```

### Modern — custom Fluent icon, badge and footer

```tsx
import { Placeholder } from '@spteck/spfx-react-controls';
import { News24Regular } from '@fluentui/react-icons';
import { Badge } from '@fluentui/react-components';

<Placeholder
  icon={<News24Regular />}
  iconText="Connect your news source"
  description="Pick a site to show its latest news here."
  badge={<Badge appearance="tint" color="brand">Not configured</Badge>}
  buttonLabel="Choose a site"
  footer={<Button appearance="subtle">Learn more</Button>}
  onConfigure={openSitesPicker}
/>;
```

### Centered and compact variants

```tsx
<Placeholder
  variant="centered"
  iconName="Page"
  iconText="No documents yet"
  description="Upload the first document to get started."
  onConfigure={openUpload}
/>

<Placeholder
  variant="compact"
  size="small"
  iconName="Settings"
  iconText="Filter this view"
  onConfigure={openFilterPanel}
/>;
```

## Theming and accessibility

- All colors, radii and shadows come from Fluent UI 9 `tokens`, so the control
  follows the active SharePoint theme (light, dark and brand).
- The icon tile is decorative (`aria-hidden`) and annotated with a
  `CustomTooltip` reading the localized "Not configured" hint; the configure
  button is a real `Button` and receives the `onConfigure` handler.
- The entrance animation respects `prefers-reduced-motion` and can be disabled
  with `animate={false}`.

## Localization

The internal strings (`notConfigured`, `configure`) live in the `placeholder`
namespace and are exposed through `usePlaceholderStrings()`. The namespace is
bundled and translated in **all 46 locales** — the same coverage as the rest of
the library. Callers can still override any of the strings through the
`LocalizationProvider` `localizationOverrides`.
