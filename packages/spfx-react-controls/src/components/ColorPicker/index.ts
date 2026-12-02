// Main component
export { ColorPicker } from './ColorPicker';

// Sub-components (for compound usage: ColorPicker.Sketch, ColorPicker.Chrome, etc.)
export { ColorPickerSaturation } from './ColorPickerSaturation';
export { ColorPickerHue } from './ColorPickerHue';
export { ColorPickerAlpha } from './ColorPickerAlpha';
export { ColorPickerShadeSlider } from './ColorPickerShadeSlider';
export { ColorPickerSwatch } from './ColorPickerSwatch';
export { ColorPickerEditableInput } from './ColorPickerEditableInput';
export { ColorPickerEditableInputRGBA } from './ColorPickerEditableInputRGBA';
export { ColorPickerEditableInputHSLA } from './ColorPickerEditableInputHSLA';
export { ColorPickerInteractive } from './ColorPickerInteractive';
export { ColorPickerSketch } from './ColorPickerSketch';
export { ColorPickerChrome } from './ColorPickerChrome';
export { ColorPickerColorful } from './ColorPickerColorful';
export { ColorPickerWheel } from './ColorPickerWheel';
export { ColorPickerCircle } from './ColorPickerCircle';
export { ColorPickerCompact } from './ColorPickerCompact';
export { ColorPickerBlock } from './ColorPickerBlock';
export { ColorPickerSlider } from './ColorPickerSlider';
export { ColorPickerTheme } from './ColorPickerTheme';

// Style hook
export { useColorPickerStyles } from './useColorPickerStyles';

// Utilities
export {
  color,
  hsvaToRgba,
  rgbaToHsva,
  hsvaToHsla,
  hslaToHsva,
  hexToHsva,
  hsvaToHex,
  hsvaToHexa,
  hexToRgba,
  rgbaToHex,
  rgbaToHexa,
  hsvaToHslString,
  hsvaToHslaString,
  hsvaToRgbString,
  hsvaToRgbaString,
  parseHue,
  hslaStringToHsva,
  rgbaStringToHsva,
  validHex,
  getContrastingColor,
  equalColorObjects,
  equalHex,
  clampHsva,
} from './colorConvert';

// Types
export type {
  IColorPickerProps,
  IColorPickerBaseProps,
  IColorPickerInteractiveProps,
  IColorPickerPointerProps,
  IColorPickerSaturationProps,
  IColorPickerHueProps,
  IColorPickerAlphaProps,
  IColorPickerShadeSliderProps,
  IColorPickerSwatchProps,
  IColorPickerEditableInputProps,
  IColorPickerEditableInputRGBAProps,
  IColorPickerEditableInputHSLAProps,
  IColorPickerSketchProps,
  IColorPickerChromeProps,
  IColorPickerColorfulProps,
  IColorPickerWheelProps,
  IColorPickerCircleProps,
  IColorPickerCompactProps,
  IColorPickerBlockProps,
  IColorPickerSliderProps,
  IColorPickerThemeProps,
  ThemeColorGroup,
  SwatchPresetColor,
} from './IColorPickerProps';
export { ChromeInputType } from './IColorPickerProps';

export type {
  HsvaColor,
  HslaColor,
  RgbaColor,
  HsvColor,
  HslColor,
  RgbColor,
  XYColor,
  ColorResult,
} from './colorConvert';
