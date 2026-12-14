import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { IColorPickerSketchProps } from "./IColorPickerProps";
import {
  color as colorUtil,
  hsvaToHex,
  validHex,
  HsvaColor,
  ColorResult,
} from "./colorConvert";
import { ColorPickerSaturation } from "./ColorPickerSaturation";
import { ColorPickerHue } from "./ColorPickerHue";
import { ColorPickerAlpha } from "./ColorPickerAlpha";
import { ColorPickerSwatch } from "./ColorPickerSwatch";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { ColorPickerEditableInputRGBA } from "./ColorPickerEditableInputRGBA";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_PRESET_COLORS = [
  "#D0021B",
  "#F5A623",
  "#F8E71C",
  "#8B572A",
  "#7ED321",
  "#417505",
  "#BD10E0",
  "#9013FE",
  "#4A90D9",
  "#50E3C2",
  "#B8E986",
  "#000000",
  "#4A4A4A",
  "#9B9B9B",
  "#FFFFFF",
];

export const ColorPickerSketch: React.FC<IColorPickerSketchProps> = ({
  color: colorProp,
  onChange,
  width = 320,
  presetColors = DEFAULT_PRESET_COLORS,
  editableDisable = false,
  disableAlpha = false,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 0, s: 0, v: 100, a: 1 };
    if (typeof c === "string") return colorUtil(c).hsva;
    return c;
  };

  const [hsva, setHsva] = useState<HsvaColor>(() => resolveHsva(colorProp));

  useEffect(() => {
    if (colorProp !== undefined) setHsva(resolveHsva(colorProp));
  }, [colorProp]);

  const handleChange = useCallback(
    (result: ColorResult) => {
      setHsva(result.hsva);
      onChange?.(result);
    },
    [onChange],
  );

  const handleHexChange = useCallback(
    (val: string) => {
      const hex = val.startsWith("#") ? val : `#${val}`;
      if (validHex(hex)) {
        const result = colorUtil(hex);
        setHsva(result.hsva);
        onChange?.(result);
      }
    },
    [onChange],
  );

  const handleSwatchClick = useCallback(
    (c: string) => {
      const result = colorUtil(c);
      setHsva(result.hsva);
      onChange?.(result);
    },
    [onChange],
  );

  const hex = hsvaToHex(hsva);

  const containerStyle = useMemo<React.CSSProperties>(
    () => ({ width, ...style }),
    [width, style],
  );

  return (
    <Stack
      direction="vertical"
      gap="m"
      className={mergeClasses(styles.sketchContainer, className)}
      style={containerStyle}
    >
      <ColorPickerSaturation hsva={hsva} onChange={handleChange} />
      <Stack direction="vertical" gap="s">
        <ColorPickerHue hsva={hsva} onChange={handleChange} />
        {!disableAlpha && (
          <ColorPickerAlpha hsva={hsva} onChange={handleChange} />
        )}
      </Stack>
      {!editableDisable && (
        <Stack direction="horizontal" gap="xs" alignItems="flex-end">
          <ColorPickerEditableInput
            label={strings.hex}
            value={hex.replace("#", "")}
            onChange={handleHexChange}
          />
          <ColorPickerEditableInputRGBA
            hsva={hsva}
            onChange={handleChange}
            showAlpha={!disableAlpha}
          />
        </Stack>
      )}
      {presetColors.length > 0 && (
        <ColorPickerSwatch
          colors={presetColors}
          color={hex}
          onClick={handleSwatchClick}
          size={16}
          radius={3}
        />
      )}
    </Stack>
  );
};
