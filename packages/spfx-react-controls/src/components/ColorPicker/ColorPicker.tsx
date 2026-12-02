import * as React from 'react';

import { ColorPickerSaturation } from './ColorPickerSaturation';
import { ColorPickerHue } from './ColorPickerHue';
import { ColorPickerAlpha } from './ColorPickerAlpha';
import { ColorPickerShadeSlider } from './ColorPickerShadeSlider';
import { ColorPickerSwatch } from './ColorPickerSwatch';
import { ColorPickerEditableInput } from './ColorPickerEditableInput';
import { ColorPickerEditableInputRGBA } from './ColorPickerEditableInputRGBA';
import { ColorPickerEditableInputHSLA } from './ColorPickerEditableInputHSLA';
import { ColorPickerSketch } from './ColorPickerSketch';
import { ColorPickerChrome } from './ColorPickerChrome';
import { ColorPickerColorful } from './ColorPickerColorful';
import { ColorPickerWheel } from './ColorPickerWheel';
import { ColorPickerCircle } from './ColorPickerCircle';
import { ColorPickerCompact } from './ColorPickerCompact';
import { ColorPickerBlock } from './ColorPickerBlock';
import { ColorPickerSlider } from './ColorPickerSlider';
import { ColorPickerTheme } from './ColorPickerTheme';
import { ColorPickerInteractive } from './ColorPickerInteractive';

import type { IColorPickerProps } from './IColorPickerProps';

/**
 * ColorPicker — compound component providing a suite of color-picking
 * controls built on Fluent UI 9.
 *
 * Usage:
 *   <ColorPicker.Sketch color="#ff0000" onChange={handleChange} />
 *   <ColorPicker.Chrome color="#00ff00" onChange={handleChange} />
 *   <ColorPicker.Colorful color="#0000ff" onChange={handleChange} />
 *   etc.
 */
export const ColorPicker: React.FC<IColorPickerProps> & {
  Saturation: typeof ColorPickerSaturation;
  Hue: typeof ColorPickerHue;
  Alpha: typeof ColorPickerAlpha;
  ShadeSlider: typeof ColorPickerShadeSlider;
  Swatch: typeof ColorPickerSwatch;
  EditableInput: typeof ColorPickerEditableInput;
  EditableInputRGBA: typeof ColorPickerEditableInputRGBA;
  EditableInputHSLA: typeof ColorPickerEditableInputHSLA;
  Interactive: typeof ColorPickerInteractive;
  Sketch: typeof ColorPickerSketch;
  Chrome: typeof ColorPickerChrome;
  Colorful: typeof ColorPickerColorful;
  Wheel: typeof ColorPickerWheel;
  Circle: typeof ColorPickerCircle;
  Compact: typeof ColorPickerCompact;
  Block: typeof ColorPickerBlock;
  Slider: typeof ColorPickerSlider;
  Theme: typeof ColorPickerTheme;
} = ({ children }) => {
  return <>{children}</>;
};

ColorPicker.displayName = 'ColorPicker';

// Attach sub-components
ColorPicker.Saturation = ColorPickerSaturation;
ColorPicker.Hue = ColorPickerHue;
ColorPicker.Alpha = ColorPickerAlpha;
ColorPicker.ShadeSlider = ColorPickerShadeSlider;
ColorPicker.Swatch = ColorPickerSwatch;
ColorPicker.EditableInput = ColorPickerEditableInput;
ColorPicker.EditableInputRGBA = ColorPickerEditableInputRGBA;
ColorPicker.EditableInputHSLA = ColorPickerEditableInputHSLA;
ColorPicker.Interactive = ColorPickerInteractive;
ColorPicker.Sketch = ColorPickerSketch;
ColorPicker.Chrome = ColorPickerChrome;
ColorPicker.Colorful = ColorPickerColorful;
ColorPicker.Wheel = ColorPickerWheel;
ColorPicker.Circle = ColorPickerCircle;
ColorPicker.Compact = ColorPickerCompact;
ColorPicker.Block = ColorPickerBlock;
ColorPicker.Slider = ColorPickerSlider;
ColorPicker.Theme = ColorPickerTheme;
