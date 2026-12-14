import React, { useState, useCallback, useEffect } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { IColorPickerColorfulProps } from "./IColorPickerProps";
import { color as colorUtil, HsvaColor, ColorResult } from "./colorConvert";
import { ColorPickerSaturation } from "./ColorPickerSaturation";
import { ColorPickerHue } from "./ColorPickerHue";
import { ColorPickerAlpha } from "./ColorPickerAlpha";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../Stack";

export const ColorPickerColorful: React.FC<IColorPickerColorfulProps> = ({
  color: colorProp,
  onChange,
  disableAlpha = false,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 0, s: 100, v: 100, a: 1 };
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

  return (
    <Stack
      direction="vertical"
      gap="m"
      className={mergeClasses(styles.colorfulContainer, className)}
      style={style}
    >
      <ColorPickerSaturation hsva={hsva} onChange={handleChange} />
      <ColorPickerHue hsva={hsva} onChange={handleChange} />
      {!disableAlpha && (
        <ColorPickerAlpha hsva={hsva} onChange={handleChange} />
      )}
    </Stack>
  );
};
