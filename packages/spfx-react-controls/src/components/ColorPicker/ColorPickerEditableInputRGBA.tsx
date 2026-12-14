import React, { useCallback, useMemo } from "react";
import { IColorPickerEditableInputRGBAProps } from "./IColorPickerProps";
import { hsvaToRgba, rgbaToHsva, color as colorUtil } from "./colorConvert";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { Stack } from "../Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

export const ColorPickerEditableInputRGBA: React.FC<
  IColorPickerEditableInputRGBAProps
> = ({ hsva, onChange, showAlpha = true, className, style }) => {
  const rgba = hsvaToRgba(hsva);
  const strings = useColorPickerStrings();

  const handleChange = useCallback(
    (channel: "r" | "g" | "b" | "a", raw: string) => {
      const val = Number(raw);
      if (isNaN(val)) return;
      const updated = { ...rgba };
      if (channel === "a") {
        updated.a = Math.max(0, Math.min(1, val / 100));
      } else {
        updated[channel] = Math.max(0, Math.min(255, Math.round(val)));
      }
      const newHsva = rgbaToHsva(updated);
      onChange?.(colorUtil(newHsva));
    },
    [rgba, onChange],
  );

  const containerStyle = useMemo<React.CSSProperties>(
    () => ({ flex: 3, minWidth: 0, ...style }),
    [style],
  );

  return (
    <Stack
      direction="horizontal"
      gap="xs"
      className={className}
      style={containerStyle}
    >
      <ColorPickerEditableInput
        label={strings.red}
        value={rgba.r}
        onChange={(v) => handleChange("r", v)}
      />
      <ColorPickerEditableInput
        label={strings.green}
        value={rgba.g}
        onChange={(v) => handleChange("g", v)}
      />
      <ColorPickerEditableInput
        label={strings.blue}
        value={rgba.b}
        onChange={(v) => handleChange("b", v)}
      />
      {showAlpha && (
        <ColorPickerEditableInput
          label={strings.alpha}
          value={Math.round(rgba.a * 100)}
          onChange={(v) => handleChange("a", v)}
        />
      )}
    </Stack>
  );
};
