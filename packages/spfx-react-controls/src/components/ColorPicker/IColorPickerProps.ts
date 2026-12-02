import * as React from 'react';
import { HsvaColor, ColorResult } from './colorConvert';

// ─── Shared Base ────────────────────────────────────────────────────────

/** Common props shared by all color picker sub-components */
export interface IColorPickerBaseProps {
  /** Additional CSS class name */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

// ─── Interactive ────────────────────────────────────────────────────────

export interface IColorPickerInteractiveProps extends IColorPickerBaseProps {
  /** Called when the user starts or continues a drag / click interaction */
  onMove?: (interaction: { left: number; top: number }) => void;
  /** Called on initial press (mousedown / touchstart) */
  onDown?: (interaction: { left: number; top: number }) => void;
}

// ─── Pointer (thumb handle) ─────────────────────────────────────────────

export interface IColorPickerPointerProps extends IColorPickerBaseProps {
  /** Pointer colour (CSS color string) */
  color?: string;
  /** Left offset, 0..1 */
  left?: number;
  /** Top offset, 0..1 (used in saturation panels) */
  top?: number;
}

// ─── Saturation ─────────────────────────────────────────────────────────

export interface IColorPickerSaturationProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Custom pointer / thumb element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
  /** Pointer radius in px @default 6 */
  radius?: number;
}

// ─── Hue ────────────────────────────────────────────────────────────────

export interface IColorPickerHueProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width of the hue bar @default '100%' */
  width?: React.CSSProperties['width'];
  /** Height of the hue bar @default 12 */
  height?: React.CSSProperties['height'];
  /** Direction of the hue bar */
  direction?: 'horizontal' | 'vertical';
  /** Custom pointer element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
  /** Pointer radius @default 6 */
  radius?: number;
}

// ─── Alpha ──────────────────────────────────────────────────────────────

export interface IColorPickerAlphaProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width of the alpha bar @default '100%' */
  width?: React.CSSProperties['width'];
  /** Height of the alpha bar @default 12 */
  height?: React.CSSProperties['height'];
  /** Direction of the alpha bar */
  direction?: 'horizontal' | 'vertical';
  /** Custom pointer element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
  /** Pointer radius @default 6 */
  radius?: number;
}

// ─── Shade Slider ───────────────────────────────────────────────────────

export interface IColorPickerShadeSliderProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width @default '100%' */
  width?: React.CSSProperties['width'];
  /** Height @default 12 */
  height?: React.CSSProperties['height'];
  /** Custom pointer element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
  /** Pointer radius @default 6 */
  radius?: number;
}

// ─── Swatch ─────────────────────────────────────────────────────────────

/** Swatch preset can be a plain hex string or an object with a title */
export type SwatchPresetColor = string | { color: string; title?: string };

export interface IColorPickerSwatchProps extends IColorPickerBaseProps {
  /** Swatch colour (CSS color string) */
  color?: string;
  /** Swatch title / tooltip */
  title?: string;
  /** Whether the swatch is currently selected */
  checked?: boolean;
  /** Whether the swatch is disabled */
  disabled?: boolean;
  /** Swatch size @default 24 */
  size?: number;
  /** Border radius @default 4 */
  radius?: number;
  /** Called when swatch is clicked */
  onClick?: (color: string) => void;
  /** Custom render function for the swatch rect */
  rectRender?: (props: React.HTMLAttributes<HTMLDivElement>) => React.ReactNode;
  /** Content before the swatch list */
  addonBefore?: React.ReactNode;
  /** Content after the swatch list */
  addonAfter?: React.ReactNode;
  /** Preset color swatches */
  colors?: SwatchPresetColor[];
  /** Render function for each preset swatch */
  rectProps?: React.HTMLAttributes<HTMLDivElement>;
}

// ─── Editable Input ─────────────────────────────────────────────────────

export interface IColorPickerEditableInputProps extends IColorPickerBaseProps {
  /** Label text (e.g. "Hex", "R", "G", "B") */
  label?: string;
  /** Current value */
  value?: string | number;
  /** Called when the value changes */
  onChange?: (value: string) => void;
  /** Input placeholder */
  placeholder?: string;
}

// ─── Editable Input RGBA ────────────────────────────────────────────────

export interface IColorPickerEditableInputRGBAProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Whether to show the alpha channel input @default true */
  showAlpha?: boolean;
}

// ─── Editable Input HSLA ────────────────────────────────────────────────

export interface IColorPickerEditableInputHSLAProps extends IColorPickerBaseProps {
  /** Current HSVA colour */
  hsva: HsvaColor;
  /** Called when the colour changes */
  onChange?: (newColor: ColorResult) => void;
  /** Whether to show the alpha channel input @default true */
  showAlpha?: boolean;
}

// ─── Sketch Picker ──────────────────────────────────────────────────────

export interface IColorPickerSketchProps extends IColorPickerBaseProps {
  /** Current color (hex string, CSS string, or HsvaColor) */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width of the picker in px @default 218 */
  width?: number;
  /** Preset swatch colors */
  presetColors?: SwatchPresetColor[];
  /** Whether to disable the hex/rgb editable inputs @default false */
  editableDisable?: boolean;
  /** Whether to disable the alpha slider/input @default false */
  disableAlpha?: boolean;
}

// ─── Chrome Picker ──────────────────────────────────────────────────────

export enum ChromeInputType {
  HEXA = 'hexa',
  RGBA = 'rgba',
  HSLA = 'hsla',
}

export interface IColorPickerChromeProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width @default 225 */
  width?: number;
  /** Whether to show the alpha slider/input @default true */
  showAlpha?: boolean;
  /** Whether to show the color-format toggle @default true */
  showColorPreview?: boolean;
  /** Whether to show the editable inputs @default true */
  showEditableInput?: boolean;
  /** Whether to show the eye-dropper button @default true */
  showEyeDropper?: boolean;
  /** Input type displayed by default @default ChromeInputType.HEXA */
  inputType?: ChromeInputType;
}

// ─── Colorful Picker ────────────────────────────────────────────────────

export interface IColorPickerColorfulProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Whether to disable the alpha slider @default false */
  disableAlpha?: boolean;
}

// ─── Wheel Picker ───────────────────────────────────────────────────────

export interface IColorPickerWheelProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width/height of the wheel @default 200 */
  width?: number;
  /** Height of the wheel @default width */
  height?: number;
  /** Custom pointer element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
}

// ─── Circle Picker ──────────────────────────────────────────────────────

export interface IColorPickerCircleProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Preset swatch colors */
  colors?: SwatchPresetColor[];
  /** Size of each swatch circle @default 28 */
  pointSize?: number;
}

// ─── Compact Picker ─────────────────────────────────────────────────────

export interface IColorPickerCompactProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Preset swatch colors */
  colors?: SwatchPresetColor[];
}

// ─── Block Picker ───────────────────────────────────────────────────────

export interface IColorPickerBlockProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Width of the picker @default 270 */
  width?: number;
  /** Preset swatch colors */
  colors?: SwatchPresetColor[];
  /** Whether to show the triangle pointer on the color preview @default true */
  showTriangle?: boolean;
}

// ─── Material Picker ────────────────────────────────────────────────────

export interface IColorPickerMaterialProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
}

// ─── Github Picker ──────────────────────────────────────────────────────

export enum GithubPlacement {
  Left = 'L',
  LeftTop = 'LT',
  LeftBottom = 'LB',
  Right = 'R',
  RightTop = 'RT',
  RightBottom = 'RB',
  Top = 'T',
  TopLeft = 'TL',
  TopRight = 'TR',
  Bottom = 'B',
  BottomLeft = 'BL',
  BottomRight = 'BR',
}

export interface IColorPickerGithubProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Preset swatch colors */
  colors?: SwatchPresetColor[];
  /** Placement of the arrow pointer @default GithubPlacement.TopLeft */
  placement?: GithubPlacement;
}
// ─── Theme Picker ───────────────────────────────────────────────────

/** A labelled group of theme colors */
export interface ThemeColorGroup {
  /** Group label displayed above the swatches (e.g. "Brand", "Neutral") */
  label: string;
  /** Swatch presets in this group — hex strings or `{ color, title }` */
  colors: SwatchPresetColor[];
}

export interface IColorPickerThemeProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Labelled groups of theme colors. Defaults to Fluent UI 9 Brand / Neutral / Status tokens. */
  groups?: ThemeColorGroup[];
  /** Size of each swatch @default 28 */
  swatchSize?: number;
}
// ─── Slider Picker ──────────────────────────────────────────────────────

export interface IColorPickerSliderProps extends IColorPickerBaseProps {
  /** Current color */
  color?: string | HsvaColor;
  /** Called when color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Number of lightness swatches to display @default 12 */
  swatchCount?: number;
  /** Custom pointer element */
  pointer?: React.ComponentType<IColorPickerPointerProps>;
}

// ─── Main Compound Props ────────────────────────────────────────────────

export interface IColorPickerProps extends IColorPickerBaseProps {
  /** Current color (hex, CSS string, or HsvaColor) — controlled mode */
  color?: string | HsvaColor;
  /** Default color (hex, CSS string, or HsvaColor) — uncontrolled mode */
  defaultColor?: string | HsvaColor;
  /** Called when the color changes */
  onChange?: (newColor: ColorResult) => void;
  /** Children (compound pattern) */
  children?: React.ReactNode;
}
