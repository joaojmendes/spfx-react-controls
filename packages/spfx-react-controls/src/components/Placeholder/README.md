# Placeholder

A Fluent 2 empty state for web parts that need setup. The classic layout centers
the icon and heading together above the description and primary action. The
flat neutral surface follows the active SharePoint theme. It
supports the classic PnP [`Placeholder`](https://pnp.github.io/sp-dev-fx-controls-react/controls/Placeholder/)
props and adds three layouts, three sizes, and optional badge and footer slots.

Composed from [`StackV2`](../stack/README.md),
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
| `badge` | `React.ReactNode` | — | Badge at the top end of the surface, such as `'Not configured'`. |
| `buttonLabel` | `string` | localized `'Configure'` | Label of the configure button. |
| `onConfigure` | `() => void` | — | Handler invoked on click — typically opens the web part property pane. |
| `hideButton` | `boolean` | `false` | Hide the configure button entirely (e.g. in read mode). |
| `contentClassName` | `string` | — | Additional class applied to the content zone. |
| `variant` | `'default' \| 'centered' \| 'compact'` | `'default'` | Layout variant. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Density preset for padding, icon size, and spacing. |
| `animate` | `boolean` | `true` | Play the entrance fade. The user's reduced motion preference takes precedence. |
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

- The surface, typography, and spacing use Fluent UI 9 `tokens`, so the control
  follows the active SharePoint theme (light, dark and brand).
- The icon is decorative (`aria-hidden`) and annotated with a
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
