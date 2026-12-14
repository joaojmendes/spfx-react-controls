import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { IColorPickerSliderProps } from "./IColorPickerProps";
import {
  color as colorUtil,
  HsvaColor,
  hsvaToHex,
  hsvaToHsla,
  equalHex,
} from "./colorConvert";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../Stack/Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_SWATCH_COUNT = 12;

export const ColorPickerSlider: React.FC<IColorPickerSliderProps> = ({
  color: colorProp,
  onChange,
  swatchCount = DEFAULT_SWATCH_COUNT,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 0, s: 100, v: 100, a: 1 };
    if (typeof c === "string") return colorUtil(c).hsva;
    return c;
  };

  const [hsva, setHsva] = useState<HsvaColor>(() => resolveHsva(colorProp));
  const [selectedLightness, setSelectedLightness] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (colorProp !== undefined) {
      const incoming = resolveHsva(colorProp);
      setHsva((prev) =>
        equalHex(hsvaToHex(prev), hsvaToHex(incoming)) ? prev : incoming,
      );
    }
  }, [colorProp]);

  const hsla = hsvaToHsla(hsva);

  const lightnesses = useMemo(() => {
    const steps: number[] = [];
    for (let i = 0; i < swatchCount; i++) {
      steps.push(Math.round((i / (swatchCount - 1)) * 100));
    }
    return steps;
  }, [swatchCount]);

  const handleClick = useCallback(
    (lightness: number) => {
      const hslStr = `hsl(${hsla.h}, ${hsla.s}%, ${lightness}%)`;
      const result = colorUtil(hslStr);
      setHsva(result.hsva);
      setSelectedLightness(lightness);
      onChange?.(result);
    },
    [hsla.h, hsla.s, onChange],
  );

  const swatchStyle = useMemo(
    () =>
      css({
        flex: 1,
        height: 12,
        cursor: "pointer",
        outline: "none",
        ":focus-visible": {
          outline: "2px solid currentColor",
          outlineOffset: 1,
        },
      }),
    [],
  );

  const selectedSwatchStyle = useMemo(
    () =>
      css({
        height: 16,
        marginTop: -2,
        borderRadius: 2,
      }),
    [],
  );

  return (
    <Stack
      direction="vertical"
      gap="xs"
      className={mergeClasses(styles.sliderContainer, className)}
      style={style}
    >
      <Stack direction="horizontal">
        {lightnesses.map((l) => {
          const isSelected = l === selectedLightness;
          return (
            <div
              key={l}
              role="button"
              tabIndex={0}
              className={mergeClasses(
                swatchStyle,
                isSelected && selectedSwatchStyle,
              )}
              style={{ backgroundColor: `hsl(${hsla.h}, ${hsla.s}%, ${l}%)` }}
              onClick={() => handleClick(l)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleClick(l);
                }
              }}
              title={`${strings.lightness}: ${l}%`}
              aria-label={`${strings.lightness} ${l}%`}
            />
          );
        })}
      </Stack>
    </Stack>
  );
};
