# ColorPicker

A set of color picker controls built on Fluent UI 9. `ColorPicker` exposes ready-made
pickers (`Sketch`, `Chrome`, `Colorful`, `Wheel`, `Circle`, `Compact`, `Block`, `Slider`,
`Theme`) and the building blocks they are made of (saturation panel, hue and alpha bars,
swatches, editable inputs), plus color conversion utilities.

## Features

- Nine preset pickers, available as `ColorPicker.<Name>` or as standalone exports
  (`ColorPickerSketch`, `ColorPickerChrome`, and so on).
- Accept a hex, `rgb()`/`rgba()`, `hsl()`/`hsla()`, or named color string, or an
  `HsvaColor` object.
- Every change reports a `ColorResult` with `hex`, `hexa`, `rgba`, `hsla`, and `hsva` values.
- Optional alpha channel, hex / RGBA / HSLA inputs, and preset swatches.
- `Theme` shows the Fluent UI 9 brand, neutral, and status tokens of the current theme.
- `Chrome` shows an eye-dropper button in browsers that support the `EyeDropper` API.
- Labels come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

export const AccentColorField: React.FC = () => {
  const [accent, setAccent] = React.useState('#0f6cbd');

  return (
    <ColorPicker.Sketch
      color={accent}
      onChange={(result: ColorResult) => setAccent(result.hex)}
      presetColors={['#0f6cbd', '#107c10', '#c50f1f', '#ffb900', '#5c2e91']}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/color-picker`.

Each preset keeps its own color state, initialized from `color` and updated whenever
`color` changes. Store the value from `onChange` and pass it back through `color`.

### Other presets

```tsx
<ColorPicker.Chrome color={accent} onChange={(r) => setAccent(r.hexa)} showEyeDropper={false} />
<ColorPicker.Colorful color={accent} onChange={(r) => setAccent(r.hex)} disableAlpha />
<ColorPicker.Wheel color={accent} onChange={(r) => setAccent(r.hex)} width={240} />
<ColorPicker.Circle color={accent} onChange={(r) => setAccent(r.hex)} pointSize={24} />
<ColorPicker.Compact color={accent} onChange={(r) => setAccent(r.hex)} />
<ColorPicker.Block color={accent} onChange={(r) => setAccent(r.hex)} showTriangle={false} />
<ColorPicker.Slider color={accent} onChange={(r) => setAccent(r.hex)} swatchCount={10} />
<ColorPicker.Theme color={accent} onChange={(r) => setAccent(r.hex)} />
```

### Custom theme groups

```tsx
<ColorPicker.Theme
  color={accent}
  onChange={(r) => setAccent(r.hex)}
  groups={[
    {
      label: 'Contoso brand',
      colors: [
        { color: '#0f6cbd', title: 'Contoso blue' },
        { color: '#107c10', title: 'Contoso green' },
        '#ffb900',
      ],
    },
  ]}
/>
```

Group colors that are not hex values (for example Fluent UI token `var(...)` values) are
resolved to hex after the picker mounts, so they reflect the theme in which it renders.

### Building a custom picker

The building blocks are controlled by an `HsvaColor` value:

```tsx
import { ColorPicker, color, type HsvaColor } from '@spteck/spfx-react-controls';

const [hsva, setHsva] = React.useState<HsvaColor>(color('#0f6cbd').hsva);

<>
  <ColorPicker.Saturation hsva={hsva} onChange={(r) => setHsva(r.hsva)} />
  <ColorPicker.Hue hsva={hsva} onChange={(r) => setHsva(r.hsva)} />
  <ColorPicker.Alpha hsva={hsva} onChange={(r) => setHsva(r.hsva)} />
  <ColorPicker.EditableInputRGBA hsva={hsva} onChange={(r) => setHsva(r.hsva)} />
</>;
```

## Props

All components also accept `className` and `style`.

### `ColorPicker`

The root component only renders its `children`. The `color`, `defaultColor`, and
`onChange` props of `IColorPickerProps` are currently not used.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Content to render. |

### `ColorPicker.Sketch`

Saturation panel, hue and alpha bars, hex and RGBA inputs, and preset swatches.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. Without a value the picker starts at white. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `width` | `number` | `320` | Picker width in pixels. |
| `presetColors` | `SwatchPresetColor[]` | 15 built-in colors | Preset swatches. Pass `[]` to hide them. |
| `editableDisable` | `boolean` | `false` | Hides the hex and RGBA inputs. |
| `disableAlpha` | `boolean` | `false` | Hides the alpha bar and alpha input. |

### `ColorPicker.Chrome`

Saturation panel, color preview, hue and alpha bars, and an input that cycles between
hex, RGBA, and HSLA.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `width` | `number` | `320` | Picker width in pixels. |
| `showAlpha` | `boolean` | `true` | Shows the alpha bar and alpha input. |
| `showColorPreview` | `boolean` | `true` | Shows the selected color preview circle. |
| `showEditableInput` | `boolean` | `true` | Shows the editable inputs and the format toggle. |
| `showEyeDropper` | `boolean` | `true` | Shows the eye-dropper button when the browser supports it. |
| `inputType` | `ChromeInputType` | `ChromeInputType.HEXA` | Initial input format: `HEXA`, `RGBA`, or `HSLA`. |

### `ColorPicker.Colorful`

Saturation panel with hue and alpha bars.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `disableAlpha` | `boolean` | `false` | Hides the alpha bar. |

### `ColorPicker.Wheel`

Hue and saturation color wheel.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `width` | `number` | `200` | Wheel width in pixels. |
| `height` | `number` | `width` | Wheel height in pixels. |
| `pointer` | `React.ComponentType<IColorPickerPointerProps>` | Built-in pointer | Custom handle component. |

### `ColorPicker.Circle`

Row of circular swatches.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Selected color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when a swatch is clicked. |
| `colors` | `SwatchPresetColor[]` | 18 Material colors | Swatches to show. |
| `pointSize` | `number` | `28` | Swatch diameter in pixels. |

### `ColorPicker.Compact`

Grid of small swatches with hex, R, G, and B inputs.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `colors` | `SwatchPresetColor[]` | 36 built-in colors | Swatches to show. |

### `ColorPicker.Block`

Color header with the hex value, swatches, and a hex input. The picker is 170 px wide.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `colors` | `SwatchPresetColor[]` | 9 built-in colors | Swatches to show. |
| `showTriangle` | `boolean` | `true` | Shows the triangle above the header. |

### `ColorPicker.Slider`

Row of lightness steps for the current hue and saturation.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when a step is clicked. |
| `swatchCount` | `number` | `12` | Number of lightness steps. |

### `ColorPicker.Theme`

Labelled groups of theme color swatches.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string \| HsvaColor` | — | Selected color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when a swatch is clicked. |
| `groups` | `ThemeColorGroup[]` | Fluent UI 9 brand, neutral, and status tokens | Swatch groups to show. |
| `swatchSize` | `number` | `28` | Swatch size in pixels. |

### `ColorPicker.Saturation`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `hsva` | `HsvaColor` | — | **Required.** Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `pointer` | `React.ComponentType<IColorPickerPointerProps>` | Built-in pointer | Custom handle component. |
| `radius` | `number` | `6` | Corner radius of the panel in pixels. |

### `ColorPicker.Hue` and `ColorPicker.Alpha`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `hsva` | `HsvaColor` | — | **Required.** Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `width` | `React.CSSProperties['width']` | `'100%'` | Bar width. |
| `height` | `React.CSSProperties['height']` | `12` | Bar height. |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | Bar direction. |
| `pointer` | `React.ComponentType<IColorPickerPointerProps>` | Built-in pointer | Custom handle component. |
| `radius` | `number` | `6` | Corner radius of the bar in pixels. |

### `ColorPicker.ShadeSlider`

Brightness bar for the current hue and saturation.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `hsva` | `HsvaColor` | — | **Required.** Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when the color changes. |
| `width` | `React.CSSProperties['width']` | `'100%'` | Bar width. |
| `height` | `React.CSSProperties['height']` | `12` | Bar height. |
| `pointer` | `React.ComponentType<IColorPickerPointerProps>` | Built-in pointer | Custom handle component. |
| `radius` | `number` | `6` | Corner radius of the bar in pixels. |

### `ColorPicker.Swatch`

Renders a list of swatches when `colors` is set, or a single swatch for `color` otherwise.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `colors` | `SwatchPresetColor[]` | `[]` | Swatches to show. |
| `color` | `string` | — | Selected color in list mode; swatch color in single mode. |
| `title` | `string` | — | Tooltip and accessible label in single mode. |
| `checked` | `boolean` | `false` | Shows the single swatch as selected. |
| `disabled` | `boolean` | — | Ignores clicks. |
| `size` | `number` | `24` | Swatch size in pixels. |
| `radius` | `number` | `4` | Swatch corner radius in pixels. |
| `onClick` | `(color: string) => void` | — | Called with the swatch color when clicked. |
| `rectRender` | `(props: React.HTMLAttributes<HTMLDivElement>) => React.ReactNode` | — | Custom renderer for the single swatch. |
| `addonBefore` | `React.ReactNode` | — | Content before the swatch list. |
| `addonAfter` | `React.ReactNode` | — | Content after the swatch list. |

### `ColorPicker.EditableInput`

Small text input that commits its value on blur or `Enter`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Label shown below the input; also the accessible label. |
| `value` | `string \| number` | — | Current value. |
| `onChange` | `(value: string) => void` | — | Called with the committed value. |
| `placeholder` | `string` | — | Input placeholder. |

### `ColorPicker.EditableInputRGBA` and `ColorPicker.EditableInputHSLA`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `hsva` | `HsvaColor` | — | **Required.** Current color. |
| `onChange` | `(newColor: ColorResult) => void` | — | Called when a channel changes. |
| `showAlpha` | `boolean` | `true` | Shows the alpha input (0–100). |

### `ColorPicker.Interactive`

Low-level pointer surface used by the other components. Positions are relative to the
element, from `0` to `1`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onMove` | `(interaction: { left: number; top: number }) => void` | — | Called while the user clicks or drags. |
| `onDown` | `(interaction: { left: number; top: number }) => void` | — | Called on mouse down or touch start. |
| `children` | `React.ReactNode` | — | Content of the surface. |

## Types

### `ColorResult`

| Property | Type | Description |
| --- | --- | --- |
| `hex` | `string` | Hex color, for example `#0f6cbd`. |
| `hexa` | `string` | Hex color with alpha. |
| `rgba` | `RgbaColor` | `{ r, g, b, a }` with channels 0–255 and alpha 0–1. |
| `hsla` | `HslaColor` | `{ h, s, l, a }`. |
| `hsva` | `HsvaColor` | `{ h, s, v, a }` with hue 0–360, saturation and value 0–100, alpha 0–1. |

### `SwatchPresetColor`

`string | { color: string; title?: string }` — a color string, or a color with a tooltip title.

### `ThemeColorGroup`

| Property | Type | Description |
| --- | --- | --- |
| `label` | `string` | Group label shown above the swatches. |
| `colors` | `SwatchPresetColor[]` | Swatches in the group. |

### `IColorPickerPointerProps`

Props passed to a custom `pointer` component.

| Property | Type | Description |
| --- | --- | --- |
| `color` | `string` | Pointer color. |
| `left` | `number` | Horizontal position, 0–1. |
| `top` | `number` | Vertical position, 0–1. |

### Utilities

`color(input)` converts a hex, `rgb()`/`rgba()`, `hsl()`/`hsla()`, or named color string, or an
`HsvaColor`, into a `ColorResult`. The package also
exports the conversion helpers `hsvaToRgba`, `rgbaToHsva`, `hsvaToHsla`, `hslaToHsva`,
`hexToHsva`, `hsvaToHex`, `hsvaToHexa`, `hexToRgba`, `rgbaToHex`, `rgbaToHexa`,
`hsvaToHslString`, `hsvaToHslaString`, `hsvaToRgbString`, `hsvaToRgbaString`, `parseHue`,
`hslaStringToHsva`, `rgbaStringToHsva`, `validHex`, `getContrastingColor`,
`equalColorObjects`, `equalHex`, and `clampHsva`.
