import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses, Button } from "@fluentui/react-components";
import { IColorPickerChromeProps, ChromeInputType } from "./IColorPickerProps";
import {
  color as colorUtil,
  hsvaToHex,
  hsvaToHexa,
  validHex,
  hsvaToRgbaString,
  HsvaColor,
  ColorResult,
} from "./colorConvert";
import { ColorPickerSaturation } from "./ColorPickerSaturation";
import { ColorPickerHue } from "./ColorPickerHue";
import { ColorPickerAlpha } from "./ColorPickerAlpha";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { ColorPickerEditableInputRGBA } from "./ColorPickerEditableInputRGBA";
import { ColorPickerEditableInputHSLA } from "./ColorPickerEditableInputHSLA";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const flexOneStyle: React.CSSProperties = { flex: 1 };
const flexNoneStyle: React.CSSProperties = { flex: "none" };
const iconButtonStyle: React.CSSProperties = {
  minWidth: 28,
  width: 28,
  padding: 0,
};

const INPUT_TYPES: ChromeInputType[] = [
  ChromeInputType.HEXA,
  ChromeInputType.RGBA,
  ChromeInputType.HSLA,
];

export const ColorPickerChrome: React.FC<IColorPickerChromeProps> = ({
  color: colorProp,
  onChange,
  width = 320,
  showAlpha = true,
  showColorPreview = true,
  showEditableInput = true,
  showEyeDropper = true,
  inputType: inputTypeProp = ChromeInputType.HEXA,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 0, s: 68, v: 100, a: 1 };
    if (typeof c === "string") return colorUtil(c).hsva;
    return c;
  };

  const [hsva, setHsva] = useState<HsvaColor>(() => resolveHsva(colorProp));
  const [inputType, setInputType] = useState<ChromeInputType>(inputTypeProp);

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

  const handleToggleInputType = useCallback(() => {
    setInputType((prev) => {
      const idx = INPUT_TYPES.indexOf(prev);
      return INPUT_TYPES[(idx + 1) % INPUT_TYPES.length]!;
    });
  }, []);

  const handleEyeDropper = useCallback(async () => {
    if (!("EyeDropper" in window)) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dropper = new (window as any).EyeDropper();
      const result = await dropper.open();
      if (result?.sRGBHex) {
        const colorResult = colorUtil(result.sRGBHex);
        setHsva(colorResult.hsva);
        onChange?.(colorResult);
      }
    } catch {
      // user cancelled
    }
  }, [onChange]);

  const hex = hsvaToHex(hsva);
  const hexa = hsvaToHexa(hsva);

  const containerStyle = useMemo<React.CSSProperties>(
    () => ({ width, ...style }),
    [width, style],
  );

  return (
    <Stack
      direction="vertical"
      gap="m"
      className={mergeClasses(styles.chromeContainer, className)}
      style={containerStyle}
    >
      <ColorPickerSaturation hsva={hsva} onChange={handleChange} />

      <Stack direction="horizontal" gap="m" alignItems="center">
        {showColorPreview && (
          <div
            className={styles.chromePreview}
            style={{ backgroundColor: hsvaToRgbaString(hsva) }}
            aria-label={`${strings.selectedColor}: ${hex}`}
          />
        )}
        <Stack direction="vertical" gap="xs" style={flexOneStyle}>
          <ColorPickerHue hsva={hsva} onChange={handleChange} />
          {showAlpha && (
            <ColorPickerAlpha hsva={hsva} onChange={handleChange} />
          )}
        </Stack>
      </Stack>

      {showEditableInput && (
        <Stack direction="horizontal" gap="xs" alignItems="flex-start">
          {inputType === ChromeInputType.HEXA && (
            <ColorPickerEditableInput
              label={strings.hex}
              value={showAlpha ? hexa.replace("#", "") : hex.replace("#", "")}
              onChange={handleHexChange}
            />
          )}
          {inputType === ChromeInputType.RGBA && (
            <ColorPickerEditableInputRGBA
              hsva={hsva}
              onChange={handleChange}
              showAlpha={showAlpha}
            />
          )}
          {inputType === ChromeInputType.HSLA && (
            <ColorPickerEditableInputHSLA
              hsva={hsva}
              onChange={handleChange}
              showAlpha={showAlpha}
            />
          )}
          <Stack direction="horizontal" gap="xs" style={flexNoneStyle}>
            <Button
              appearance="subtle"
              size="small"
              icon={<span>⇅</span>}
              onClick={handleToggleInputType}
              aria-label={strings.toggleColorFormat}
              style={iconButtonStyle}
            />
            {showEyeDropper && "EyeDropper" in window && (
              <Button
                appearance="subtle"
                size="small"
                icon={<span>💧</span>}
                onClick={handleEyeDropper}
                aria-label={strings.eyeDropper}
                style={iconButtonStyle}
              />
            )}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};
