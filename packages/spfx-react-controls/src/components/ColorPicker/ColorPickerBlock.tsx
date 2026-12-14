import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import { IColorPickerBlockProps, SwatchPresetColor } from "./IColorPickerProps";
import {
  color as colorUtil,
  HsvaColor,
  hsvaToHex,
  equalHex,
  getContrastingColor,
} from "./colorConvert";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { Stack } from "../Stack/Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_BLOCK_COLORS: SwatchPresetColor[] = [
  "#D9E3F0",
  "#F47373",
  "#697689",
  "#37D67A",
  "#2CCCE4",
  "#555555",
  "#dce775",
  "#ff8a65",
  "#ba68c8",
];

export const ColorPickerBlock: React.FC<IColorPickerBlockProps> = ({
  color: colorProp,
  onChange,
  colors = DEFAULT_BLOCK_COLORS,
  showTriangle = true,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 214, s: 13, v: 100, a: 1 };
    if (typeof c === "string") return colorUtil(c).hsva;
    return c;
  };

  const [hsva, setHsva] = useState<HsvaColor>(() => resolveHsva(colorProp));

  useEffect(() => {
    if (colorProp !== undefined) setHsva(resolveHsva(colorProp));
  }, [colorProp]);

  const currentHex = hsvaToHex(hsva);

  const handleSwatchClick = useCallback(
    (hex: string) => {
      const result = colorUtil(hex);
      setHsva(result.hsva);
      onChange?.(result);
    },
    [onChange],
  );

  const handleHexChange = useCallback(
    (value: string) => {
      const hex = value.startsWith("#") ? value : `#${value}`;
      if (/^#[0-9a-fA-F]{3,8}$/.test(hex)) {
        const result = colorUtil(hex);
        setHsva(result.hsva);
        onChange?.(result);
      }
    },
    [onChange],
  );

  const swatchHexes = useMemo(
    () => colors.map((c) => (typeof c === "string" ? c : c.color)),
    [colors],
  );

  const headerStyle = useMemo(
    () =>
      css({
        width: "100%",
        height: 110,
        borderRadius: `${tokens.borderRadiusMedium} ${tokens.borderRadiusMedium} 0 0`,
        backgroundColor: currentHex,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "flex-start",
        padding: 10,
        position: "relative",
        boxSizing: "border-box",
      }),
    [currentHex],
  );

  const headerTextStyle = useMemo(
    () =>
      css({
        color: getContrastingColor(currentHex),
        fontSize: tokens.fontSizeBase400,
        fontWeight: tokens.fontWeightSemibold,
      }),
    [currentHex],
  );

  const triangleStyle = useMemo(
    () =>
      css({
        width: 0,
        height: 0,
        borderStyle: "solid",
        borderWidth: "0 10px 10px 10px",
        borderColor: `transparent transparent ${currentHex} transparent`,
        position: "absolute",
        top: -10,
        left: 12,
      }),
    [currentHex],
  );

  const swatchStyle = useMemo(
    () =>
      css({
        width: 22,
        height: 22,
        borderRadius: tokens.borderRadiusSmall,
        cursor: "pointer",
        boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.15)`,
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "transform 120ms ease, box-shadow 120ms ease",
        "&:hover": {
          transform: "scale(1.2)",
          zIndex: 1,
          boxShadow:
            "0 0 0 2px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.3)",
        },
        "&:focus-visible": {
          outline: "2px solid #005fb8",
          outlineOffset: 2,
        },
      }),
    [],
  );

  const containerStyle = useMemo<React.CSSProperties>(
    () => ({ width: 170, ...style }),
    [style],
  );
  const innerPadding = useMemo<React.CSSProperties>(
    () => ({ padding: 10 }),
    [],
  );

  return (
    <Stack
      direction="vertical"
      className={mergeClasses(styles.blockContainer, className)}
      style={containerStyle}
    >
      <div className={headerStyle}>
        {showTriangle && <div className={triangleStyle} />}
        <span className={headerTextStyle}>{currentHex.toUpperCase()}</span>
      </div>
      <Stack direction="vertical" gap="s" style={innerPadding}>
        <Stack direction="horizontal" wrap gap="xs">
          {swatchHexes.map((hex) => (
            <div
              key={hex}
              role="button"
              tabIndex={0}
              className={swatchStyle}
              style={{ backgroundColor: hex }}
              onClick={() => handleSwatchClick(hex)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSwatchClick(hex);
                }
              }}
              title={hex}
              aria-label={hex}
            >
              {equalHex(hex, currentHex) && (
                <svg width={12} height={12} viewBox="0 0 24 24">
                  <path
                    fill={getContrastingColor(hex)}
                    d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"
                  />
                </svg>
              )}
            </div>
          ))}
        </Stack>
        <ColorPickerEditableInput
          label={strings.hex}
          value={currentHex.replace("#", "")}
          onChange={handleHexChange}
        />
      </Stack>
    </Stack>
  );
};
