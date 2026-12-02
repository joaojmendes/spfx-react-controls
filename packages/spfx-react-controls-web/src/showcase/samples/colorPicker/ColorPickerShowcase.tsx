import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  colorPickerSketchCode,
  colorPickerChromeCode,
  colorPickerColorfulCode,
  colorPickerWheelCode,
  colorPickerCircleCode,
  colorPickerCompactCode,
  colorPickerBlockCode,
  colorPickerSliderCode,
  colorPickerThemeCode,
} from '../../data/colorPickerShowcaseCodeSamples';
import {
  colorPickerSketchProps,
  colorPickerChromeProps,
  colorPickerColorfulProps,
  colorPickerWheelProps,
  colorPickerCircleProps,
  colorPickerCompactProps,
  colorPickerBlockProps,
  colorPickerSliderProps,
  colorPickerThemeProps,
} from '../../data/componentProps';
import {
  ColorPicker,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type { ColorResult } from '@spteck/spfx-react-controls';

/* ─── Helpers ─── */

const ColorPreview: React.FC<{ hex: string }> = ({ hex }) => (
  <Stack direction="horizontal" gap="s" alignItems="center">
    <div
      style={{
        width: 24,
        height: 24,
        borderRadius: 4,
        background: hex,
        border: `1px solid ${tokens.colorNeutralStroke1}`,
      }}
    />
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {hex}
    </TypographyControl>
  </Stack>
);

/* ─── Page ─── */

export const ColorPickerShowcase: React.FC = () => {
  const [sketchColor, setSketchColor] = useState('#1ea7fd');
  const [chromeColor, setChromeColor] = useState('#1ea7fd');
  const [colorfulColor, setColorfulColor] = useState('#1ea7fd');
  const [wheelColor, setWheelColor] = useState('#1ea7fd');
  const [circleColor, setCircleColor] = useState('#f44336');
  const [compactColor, setCompactColor] = useState('#4A90D9');
  const [blockColor, setBlockColor] = useState('#D9E3F0');
  const [sliderColor, setSliderColor] = useState('#1ea7fd');
  const [themeColor, setThemeColor] = useState('');

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Color Picker"
        description="A comprehensive suite of color pickers — Sketch, Chrome, Colorful, Wheel, Circle, Compact, Block, Slider, and Theme — built with Fluent UI 9."
      />

      {/* Sketch */}
      <ShowcaseSection
        title="Sketch Picker"
        description="Full-featured picker with saturation panel, hue &amp; alpha bars, hex input, RGBA inputs, and preset color swatches."
        properties={colorPickerSketchProps}
        code={colorPickerSketchCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Sketch
            color={sketchColor}
            onChange={(r: ColorResult) => setSketchColor(r.hex)}
          />
          <ColorPreview hex={sketchColor} />
        </Stack>
      </ShowcaseSection>

      {/* Chrome */}
      <ShowcaseSection
        title="Chrome Picker"
        description="Google Chrome–style picker with an input mode toggle (Hex / RGBA / HSLA), optional EyeDropper API support, and alpha channel."
        properties={colorPickerChromeProps}
        code={colorPickerChromeCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Chrome
            color={chromeColor}
            onChange={(r: ColorResult) => setChromeColor(r.hex)}
            showAlpha
          />
          <ColorPreview hex={chromeColor} />
        </Stack>
      </ShowcaseSection>

      {/* Colorful */}
      <ShowcaseSection
        title="Colorful Picker"
        description="Minimal picker with just a saturation panel and a hue bar. Optionally includes an alpha bar."
        properties={colorPickerColorfulProps}
        code={colorPickerColorfulCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Colorful
            color={colorfulColor}
            onChange={(r: ColorResult) => setColorfulColor(r.hex)}
          />
          <ColorPreview hex={colorfulColor} />
        </Stack>
      </ShowcaseSection>

      {/* Wheel */}
      <ShowcaseSection
        title="Wheel Picker"
        description="Circular hue wheel with a pointer on the rim. Click to pick a hue angle."
        properties={colorPickerWheelProps}
        code={colorPickerWheelCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Wheel
            color={wheelColor}
            onChange={(r: ColorResult) => setWheelColor(r.hex)}
            width={250}
            height={250}
          />
          <ColorPreview hex={wheelColor} />
        </Stack>
      </ShowcaseSection>

      {/* Circle */}
      <ShowcaseSection
        title="Circle Picker"
        description="Preset color circles with a scale animation on selection."
        properties={colorPickerCircleProps}
        code={colorPickerCircleCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Circle
            color={circleColor}
            onChange={(r: ColorResult) => setCircleColor(r.hex)}
          />
          <ColorPreview hex={circleColor} />
        </Stack>
      </ShowcaseSection>

      {/* Compact */}
      <ShowcaseSection
        title="Compact Picker"
        description="Grid of preset swatches with a hex/RGB input row."
        properties={colorPickerCompactProps}
        code={colorPickerCompactCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Compact
            color={compactColor}
            onChange={(r: ColorResult) => setCompactColor(r.hex)}
          />
          <ColorPreview hex={compactColor} />
        </Stack>
      </ShowcaseSection>

      {/* Block */}
      <ShowcaseSection
        title="Block Picker"
        description="Color header card with triangle pointer, swatch grid, and hex input."
        properties={colorPickerBlockProps}
        code={colorPickerBlockCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Block
            color={blockColor}
            onChange={(r: ColorResult) => setBlockColor(r.hex)}
            width={170}
          />
          <ColorPreview hex={blockColor} />
        </Stack>
      </ShowcaseSection>

      {/* Slider */}
      <ShowcaseSection
        title="Slider Picker"
        description="A row of lightness variation swatches for the current hue — great for quick tone selection."
        properties={colorPickerSliderProps}
        code={colorPickerSliderCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Slider
            color={sliderColor}
            onChange={(r: ColorResult) => setSliderColor(r.hex)}
          />
          <ColorPreview hex={sliderColor} />
        </Stack>
      </ShowcaseSection>

      {/* Theme */}
      <ShowcaseSection
        title="Theme Picker"
        description="Fluent UI 9 design-token colors organised in labelled groups (Brand, Neutral, Status). Select a theme color to use in your application."
        properties={colorPickerThemeProps}
        code={colorPickerThemeCode}
      >
        <Stack direction="vertical" gap="m">
          <ColorPicker.Theme
            color={themeColor}
            onChange={(r: ColorResult) => setThemeColor(r.hex)}
          />
          <ColorPreview hex={themeColor} />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
