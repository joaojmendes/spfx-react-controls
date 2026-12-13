import React, { useCallback, useMemo } from "react";
import { IColorPickerEditableInputHSLAProps } from "./IColorPickerProps";
import { hsvaToHsla, hslaToHsva, color as colorUtil } from "./colorConvert";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { Stack } from "../Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

export const ColorPickerEditableInputHSLA: React.FC<
  IColorPickerEditableInputHSLAProps
> = ({ hsva, onChange, showAlpha = true, className, style }) => {
  const hsla = hsvaToHsla(hsva);
  const strings = useColorPickerStrings();

  const handleChange = useCallback(
    (channel: "h" | "s" | "l" | "a", raw: string) => {
      const val = Number(raw);
      if (isNaN(val)) return;
      const updated = { ...hsla };
      if (channel === "a") {
        updated.a = Math.max(0, Math.min(1, val / 100));
      } else if (channel === "h") {
        updated.h = Math.max(0, Math.min(360, Math.round(val)));
      } else {
        updated[channel] = Math.max(0, Math.min(100, Math.round(val)));
      }
      const newHsva = hslaToHsva(updated);
      onChange?.(colorUtil(newHsva));
    },
    [hsla, onChange],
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
        label={strings.hue}
        value={Math.round(hsla.h)}
        onChange={(v) => handleChange("h", v)}
      />
      <ColorPickerEditableInput
        label={strings.saturation}
        value={Math.round(hsla.s)}
        onChange={(v) => handleChange("s", v)}
      />
      <ColorPickerEditableInput
        label={strings.lightness}
        value={Math.round(hsla.l)}
        onChange={(v) => handleChange("l", v)}
      />
      {showAlpha && (
        <ColorPickerEditableInput
          label={strings.alpha}
          value={Math.round(hsla.a * 100)}
          onChange={(v) => handleChange("a", v)}
        />
      )}
    </Stack>
  );
};
