import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses, tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import {
  IColorPickerCompactProps,
  SwatchPresetColor,
} from "./IColorPickerProps";
import {
  color as colorUtil,
  HsvaColor,
  hsvaToHex,
  hsvaToRgba,
  equalHex,
} from "./colorConvert";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { ColorPickerEditableInput } from "./ColorPickerEditableInput";
import { Stack } from "../Stack/Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_COMPACT_COLORS: SwatchPresetColor[] = [
  "#4D4D4D",
  "#999999",
  "#FFFFFF",
  "#F44E3B",
  "#FE9200",
  "#FCDC00",
  "#DBDF00",
  "#A4DD00",
  "#68CCCA",
  "#73D8FF",
  "#AEA1FF",
  "#FDA1FF",
  "#333333",
  "#808080",
  "#CCCCCC",
  "#D33115",
  "#E27300",
  "#FCC400",
  "#B0BC00",
  "#68BC00",
  "#16A5A5",
  "#009CE0",
  "#7B64FF",
  "#FA28FF",
  "#000000",
  "#666666",
  "#B3B3B3",
  "#9F0500",
  "#C45100",
  "#FB9E00",
  "#808900",
  "#194D33",
  "#0C797D",
  "#0062B1",
  "#653294",
  "#AB149E",
];

const CompactPoint: React.FC<{
  hex: string;
  selected: boolean;
  onClick: (hex: string) => void;
}> = React.memo(({ hex, selected, onClick }) => {
  const pointStyle = useMemo(
    () =>
      css({
        width: 15,
        height: 15,
        position: "relative",
        cursor: "pointer",
        overflow: "visible",
        transition: "transform 120ms ease, box-shadow 120ms ease",
        borderRadius: 2,
        ...(selected && {
          transform: "scale(1.2)",
          zIndex: 1,
          boxShadow:
            "0 0 0 2px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.3)",
        }),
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
    [selected],
  );

  const swatchStyle = useMemo(
    () =>
      css({
        width: "100%",
        height: "100%",
        backgroundColor: hex,
        boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.1)`,
        borderRadius: "inherit",
      }),
    [hex],
  );

  const selectedRingStyle = useMemo(
    () =>
      css({
        position: "absolute",
        inset: -1,
        borderRadius: 3,
        border: `1px solid ${tokens.colorBrandStroke1}`,
        pointerEvents: "none",
      }),
    [],
  );

  const handleClick = useCallback(() => onClick(hex), [onClick, hex]);
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick(hex);
      }
    },
    [onClick, hex],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      className={pointStyle}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={hex}
      aria-label={hex}
    >
      <div className={swatchStyle} />
      {selected && <div className={selectedRingStyle} />}
    </div>
  );
});

export const ColorPickerCompact: React.FC<IColorPickerCompactProps> = ({
  color: colorProp,
  onChange,
  colors = DEFAULT_COMPACT_COLORS,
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

  useEffect(() => {
    if (colorProp !== undefined) {
      setHsva(resolveHsva(colorProp));
    }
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

  const handleRgbChange = useCallback(
    (channel: "r" | "g" | "b") => (value: string) => {
      const num = Math.max(0, Math.min(255, parseInt(value, 10) || 0));
      const rgba = hsvaToRgba(hsva);
      const newRgba = { ...rgba, [channel]: num };
      const result = colorUtil(
        `rgba(${newRgba.r}, ${newRgba.g}, ${newRgba.b}, ${newRgba.a})`,
      );
      setHsva(result.hsva);
      onChange?.(result);
    },
    [hsva, onChange],
  );

  const rgba = hsvaToRgba(hsva);
  const swatchHexes = useMemo(
    () => colors.map((c) => (typeof c === "string" ? c : c.color)),
    [colors],
  );
  // Pre-compute normalized hex for each swatch (same round-trip as currentHex)
  const normalizedSwatchMap = useMemo(
    () =>
      new Map(swatchHexes.map((hex) => [hex, hsvaToHex(colorUtil(hex).hsva)])),
    [swatchHexes],
  );
  const swatchGridStyle = useMemo<React.CSSProperties>(
    () => ({ width: 240, gap: 5 }),
    [],
  );
  const inputRowStyle = useMemo<React.CSSProperties>(
    () => ({ paddingTop: 4, width: 240 }),
    [],
  );

  return (
    <Stack
      direction="vertical"
      gap="xs"
      className={mergeClasses(styles.compactContainer, className)}
      style={style}
    >
      <Stack direction="horizontal" wrap style={swatchGridStyle}>
        {swatchHexes.map((hex) => (
          <CompactPoint
            key={hex}
            hex={hex}
            selected={equalHex(normalizedSwatchMap.get(hex) || hex, currentHex)}
            onClick={handleSwatchClick}
          />
        ))}
      </Stack>
      <Stack direction="horizontal" gap="xs" style={inputRowStyle}>
        <ColorPickerEditableInput
          label={strings.hex}
          value={currentHex.replace("#", "")}
          onChange={handleHexChange}
        />
        <ColorPickerEditableInput
          label={strings.red}
          value={String(rgba.r)}
          onChange={handleRgbChange("r")}
        />
        <ColorPickerEditableInput
          label={strings.green}
          value={String(rgba.g)}
          onChange={handleRgbChange("g")}
        />
        <ColorPickerEditableInput
          label={strings.blue}
          value={String(rgba.b)}
          onChange={handleRgbChange("b")}
        />
      </Stack>
    </Stack>
  );
};
