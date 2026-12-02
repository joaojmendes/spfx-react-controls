/*     ColorPicker Showcase — Code Samples     */

export const colorPickerSketchCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#1ea7fd');

<ColorPicker.Sketch
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
/>`;

export const colorPickerChromeCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#1ea7fd');

<ColorPicker.Chrome
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
  showAlpha
/>`;

export const colorPickerColorfulCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#1ea7fd');

<ColorPicker.Colorful
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
  showAlpha
/>`;

export const colorPickerWheelCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#1ea7fd');

<ColorPicker.Wheel
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
  width={250}
  height={250}
/>`;

export const colorPickerCircleCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#f44336');

<ColorPicker.Circle
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
/>`;

export const colorPickerCompactCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#4A90D9');

<ColorPicker.Compact
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
/>`;

export const colorPickerBlockCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#D9E3F0');

<ColorPicker.Block
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
  width="170px"
/>`;

export const colorPickerSliderCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('#1ea7fd');

<ColorPicker.Slider
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
/>`;

export const colorPickerThemeCode = `import { useState } from 'react';
import { ColorPicker, type ColorResult } from '@spteck/spfx-react-controls';

const [color, setColor] = useState('');

<ColorPicker.Theme
  color={color}
  onChange={(r: ColorResult) => setColor(r.hex)}
/>`;
