# CustomTooltip

A portal-safe Fluent UI v9 tooltip for `@spteck/spfx-react-controls`.

The control reads the active theme from `SPFxControlsProvider` and applies
concrete theme values directly to the tooltip content slot.

## Usage

```tsx
import {
  CustomTooltip,
  SPFxControlsProvider,
} from "@spteck/spfx-react-controls";
import { Button } from "@fluentui/react-components";
import { PersonRegular } from "@fluentui/react-icons";

<SPFxControlsProvider context={this.context}>
  <CustomTooltip content="Open profile" relationship="label">
    <Button
      appearance="subtle"
      icon={<PersonRegular />}
      aria-label="Open profile"
    />
  </CustomTooltip>
</SPFxControlsProvider>
```

Also available from the focused entry point `@spteck/spfx-react-controls/custom-tooltip`.

For visible text, use `relationship="description"`:

```tsx
import { Body1Strong } from "@fluentui/react-components";

<CustomTooltip
  content={displayName}
  relationship="description"
>
  <Body1Strong>
    {displayName}
  </Body1Strong>
</CustomTooltip>
```

## Appearances

```tsx
appearance="normal"
appearance="inverted"
appearance="brand"
appearance="subtle"
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)).
  The control throws an error when the provider is missing. Do not wrap each tooltip
  or child control in another provider.

## Props

### `CustomTooltip`

`ICustomTooltipProps` extends the Fluent UI `TooltipProps` without `appearance`,
`children` and `content`, so other Tooltip props such as `positioning`,
`showDelay`, `hideDelay`, `visible`, `onVisibleChange` and `mountNode` are passed through.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `React.ReactNode` | — | **Required.** Tooltip content. |
| `children` | `React.ReactElement` | — | **Required.** A single element that can receive the event and accessibility props injected by the Fluent UI Tooltip. |
| `relationship` | `'label' \| 'description' \| 'inaccessible'` | `'description'` | **Required.** Whether the tooltip labels or describes its trigger. The type requires it; at runtime it falls back to `'description'`. |
| `appearance` | `'normal' \| 'inverted' \| 'brand' \| 'subtle'` | `'normal'` | Color scheme of the tooltip. |
| `withArrow` | `boolean` | `false` | Renders an arrow pointing to the trigger. |
| `contentClassName` | `string` | — | Class applied to the tooltip content slot. |
| `contentStyle` | `React.CSSProperties` | — | Inline styles merged after the generated theme styles. |
| `maxWidth` | `number \| string` | `320` | Maximum tooltip width. Numbers are treated as px. |
| `contentPadding` | `number \| string` | `'6px 12px'` | Tooltip content padding. Numbers are treated as px. |
| `zIndex` | `number` | — | z-index of the portal-rendered tooltip content. |

`withArrow` defaults to `false` because the tooltip body is explicitly styled.
It may be enabled where the Fluent portal has access to the same theme tokens.
